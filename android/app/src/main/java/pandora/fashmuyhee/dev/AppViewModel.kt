package pandora.fashmuyhee.dev

import android.content.Intent
import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.flow.*
import org.json.JSONArray
import org.json.JSONObject
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.features.actions.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.*
import pandora.fashmuyhee.dev.services.*
import java.io.File

/** Coordinates navigation, selection and existing file actions without putting I/O in screens. */
internal class AppViewModel(saved: SavedStateHandle) : ViewModel() {
    val navigator = Navigator(saved)
    private val mutableActions = MutableStateFlow(ActionState())
    val actions = mutableActions.asStateFlow()
    private val mutableSelection = MutableStateFlow<List<FileItem>>(emptyList())
    val selection = mutableSelection.asStateFlow()
    private val mutableClipboard = MutableStateFlow<FileClipboard?>(null)
    val clipboard = mutableClipboard.asStateFlow()
    private val noticesChannel = Channel<Notice>(Channel.BUFFERED)
    val notices = noticesChannel.receiveAsFlow()
    private var lastTrash: List<TrashItem> = emptyList()
    var holdExternalLock = false
    var pendingVaultImport: List<String> = emptyList()
    val settings get() = AppServices.settings
    /** Opens an existing file with the matching built-in viewer or Android chooser. */
    fun open(item: FileItem) {
        clearSelection()
        if (item.directory) navigator.open(Destination("folder", item.path))
        else if (item.path.startsWith("content://")) runWork {
            val imported = IncomingFiles.openCopy(AppServices.activity ?: return@runWork, item.path)
            withContext(Dispatchers.Main) { open(imported) }
        }
        else when {
            item.kind == "archive" -> navigator.open(Destination("archive", item.path))
            item.kind in setOf("image", "video", "audio", "pdf") || item.name.endsWith(".apk", true) || isText(item.name) -> navigator.open(Destination("viewer", item.path))
            else -> external { AppServices.storage.openWith(item.path) }
        }
    }
    fun select(item: FileItem) { mutableSelection.value = if (selection.value.any { it.path == item.path }) selection.value.filterNot { it.path == item.path } else selection.value + item }
    fun selectAll(items: List<FileItem>) { mutableSelection.value = items }
    fun clearSelection() { mutableSelection.value = emptyList() }
    fun showSheet(sheet: String, targets: List<FileItem> = selection.value, folder: String = "", entries: Set<String> = emptySet()) { mutableActions.value = ActionState(sheet, targets, folder, entries = entries) }
    fun dismissSheet() { if (!actions.value.busy) mutableActions.value = ActionState() }
    fun message(text: String) { noticesChannel.trySend(Notice(text)) }
    /** Runs a service action with visible progress and an actionable error in the current sheet. */
    fun runWork(close: Boolean = false, block: suspend () -> Unit) {
        viewModelScope.launch {
            mutableActions.value = actions.value.copy(busy = true, error = "")
            try {
                withContext(Dispatchers.IO) { block() }
                AppServices.files.changed()
                if (close) { mutableActions.value = ActionState(); clearSelection() }
            } catch (e: CancellationException) { throw e }
            catch (e: Exception) { mutableActions.value = actions.value.copy(error = e.message ?: "Couldn't complete this action"); message(e.message ?: "Couldn't complete this action") }
            finally { mutableActions.value = actions.value.copy(busy = false) }
        }
    }
    /** Activates the selected action using the same contextual availability as the original app. */
    fun action(name: String, targets: List<FileItem> = actions.value.targets.ifEmpty { selection.value }) {
        when (name) {
            "copy", "move" -> { mutableClipboard.value = FileClipboard(targets, name == "move"); dismissSheet(); clearSelection(); showSheet("destination", targets, AppServices.files.root) }
            "share" -> { dismissSheet(); external { AppServices.storage.shareFiles(targets.map { it.path }.toTypedArray()) } }
            "openWith" -> { dismissSheet(); targets.firstOrNull()?.let { item -> external { AppServices.storage.openWith(item.path) } } }
            "pin" -> { targets.forEach { settings.togglePin(it.path) }; dismissSheet(); clearSelection(); message("Pins updated") }
            "favourite" -> { targets.forEach { settings.toggleFavourite(it.path) }; dismissSheet() }
            "vault" -> {
                dismissSheet(); pendingVaultImport = targets.filterNot { it.directory }.map { it.path }
                navigator.open(Destination("vault")); clearSelection()
            }
            "delete" -> {
                val confirm = settings.obj("settings.files").optBoolean("confirmDelete", true)
                if (!confirm && settings.obj("settings.files").optBoolean("useTrash", true)) delete(targets, false) else showSheet("delete", targets)
            }
            else -> showSheet(name, targets)
        }
    }
    /** Deletes only the reviewed items; Trash provides a working Undo callback. */
    fun delete(targets: List<FileItem>, permanently: Boolean) = runWork(close = true) {
        if (permanently) {
            targets.forEach { item -> check(File(item.path).deleteRecursively()) { "Couldn't delete ${item.name}" }; settings.remap(item.path, null) }
            message("Deleted ${plural(targets.size, "item")}")
        } else {
            lastTrash = AppServices.trash.move(targets.map { it.path })
            noticesChannel.send(Notice("Moved ${targets.size} ${if (targets.size == 1) "item" else "items"} to Trash", true))
        }
        AppServices.storage.scanPaths(targets.map { it.path }.toTypedArray())
    }
    fun undo() = runWork { lastTrash.forEach { AppServices.trash.restore(it) }; lastTrash = emptyList(); message("Restored from Trash") }
    /** Creates a filesystem item with validation and no silent replacement. */
    fun create(name: String, directory: Boolean) {
        val parent = actions.value.folder
        runWork(close = true) { FileMutations.create(File(parent), name, directory); message(if (directory) "Folder created" else "File created") }
    }
    /** Applies a single rename or the reviewed batch, remapping saved file references. */
    fun rename(names: List<String>) {
        val targets = actions.value.targets
        runWork(close = true) {
            require(names.size == targets.size)
            val pairs = targets.zip(names).map { (item, name) -> File(item.path) to File(File(item.path).parentFile, name) }
            FileMutations.rename(pairs)
            settings.remapMany(pairs.map { (from, to) -> from.path to to.path })
            AppServices.storage.scanPaths((pairs.map { it.first.path } + pairs.map { it.second.path }).toTypedArray())
            message("Renamed ${plural(targets.size, "item")}")
        }
    }
    fun cancelPaste() { mutableClipboard.value = null; dismissSheet() }
    /** Copies files explicitly shared to Pandora into the folder selected by the user. */
    /** Files another app shared, waiting on the Save to Pandora screen; held in memory only. */
    var incoming: List<FileItem> = emptyList()
    /** Opens Save to Pandora for files shared from another app. */
    fun prepareIncoming(items: List<FileItem>) { incoming = items; navigator.open(Destination("receive")) }
    /** Folders recently saved, copied or moved into, newest first. */
    fun recentDestinations(): List<String> = settings.array("transfer.recentDestinations").let { array -> (0 until array.length()).map { array.optString(it) } }
    /** Puts [folder] first in the recent destinations, keeping eight. */
    fun rememberDestination(folder: String) = settings.put("transfer.recentDestinations", JSONArray((listOf(folder) + recentDestinations()).distinct().take(8)))
    /** Resolves collisions explicitly before queuing copy or move work. */
    fun paste(folder: String, policy: String, choices: Map<String, String> = emptyMap()) {
        val clip = clipboard.value ?: return
        runWork(close = true) {
            require(File(folder).isDirectory) { "Choose an available folder" }
            val items = clip.items.mapNotNull { item ->
                val original = File(item.path)
                var destination = File(folder, item.name)
                val resolved = if (policy == "ask") choices[item.path] ?: "keep" else policy
                require(original.canonicalPath != destination.canonicalPath) { "This is the source folder" }
                if (destination.exists()) {
                    when (resolved) { "skip" -> return@mapNotNull null; "keep" -> destination = availableFile(File(folder), item.name, item.directory) }
                }
                TransferItem(item.path, destination.path, resolved == "replace")
            }
            if (items.isNotEmpty()) AppServices.transfers.enqueue(items, clip.move)
            rememberDestination(folder)
            mutableClipboard.value = null; message("Added to Operations")
        }
    }
    /** Applies or removes a tag from all selected paths, preserving unrelated tags. */
    fun applyTag(id: String, enabled: Boolean) {
        val data = settings.obj("files.tags")
        val items = (data.optJSONArray("items") ?: JSONArray()).objects().toMutableList()
        actions.value.targets.forEach { file ->
            val existing = items.firstOrNull { it.optString("path") == file.path } ?: JSONObject().put("path", file.path).put("tags", JSONArray()).also { items.add(it) }
            val ids = existing.getJSONArray("tags").let { array -> (0 until array.length()).map { array.optString(it) } }
            existing.put("tags", JSONArray(if (enabled) (ids + id).distinct() else ids - id))
        }
        settings.put("files.tags", data.put("items", JSONArray(items)))
    }
    fun newTag(name: String, color: String) {
        if (name.isBlank()) return
        val data = settings.obj("files.tags")
        val tags = data.optJSONArray("tags") ?: JSONArray()
        val id = java.util.UUID.randomUUID().toString()
        tags.put(JSONObject().put("id", id).put("name", name.trim()).put("color", color))
        settings.put("files.tags", data.put("tags", tags)); applyTag(id, true)
    }
    /** Hands a read-only URI to Android while suspending the lock for the owned external action. */
    fun external(action: () -> Boolean) { holdExternalLock = true; if (!action()) { holdExternalLock = false; message("No app could complete this action") } }
    companion object {
        fun isText(name: String) = pandora.fashmuyhee.dev.features.viewer.isViewerText(name)
    }
}
