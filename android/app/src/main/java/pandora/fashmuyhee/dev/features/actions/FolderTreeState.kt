package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.*
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import java.io.File

/**
 * State of the destination picker's folder tree. Subfolders load lazily on the IO dispatcher
 * the first time a folder is expanded.
 *
 * @property reveal Set when the selection should be scrolled into view (after opening on a
 * folder or picking a recent one); the list clears it once it has scrolled.
 */
internal class FolderTreeState(private val scope: CoroutineScope) {
    var root by mutableStateOf<String?>(null); private set
    var selected by mutableStateOf<String?>(null)
    var reveal by mutableStateOf(false)
    var error by mutableStateOf<String?>(null); private set
    private var children by mutableStateOf<Map<String, List<FileItem>>>(emptyMap())
    private var expanded by mutableStateOf<Set<String>>(emptySet())

    /** Visible rows, depth-first. */
    val rows by derivedStateOf { root?.let { flattenTree(it, children, expanded) } ?: emptyList() }

    private suspend fun load(folder: String, fresh: Boolean = false): List<FileItem> {
        if (!fresh) children[folder]?.let { return it }
        val list = runCatching { withContext(Dispatchers.IO) { AppServices.files.list(folder).filter { it.directory && !it.name.startsWith('.') }.sortedBy { it.name.lowercase() } } }
            .onFailure { error = it.message ?: "Couldn't read folders" }.getOrDefault(emptyList())
        children = children + (folder to list)
        return list
    }

    /** Shows a volume's top-level folders and selects the volume root itself. */
    fun showVolume(volume: String) {
        root = volume; expanded = emptySet(); selected = volume; error = null
        scope.launch { load(volume) }
    }

    /** Expands or collapses one folder. */
    fun toggle(path: String) {
        if (path in expanded) { expanded = expanded - path; return }
        expanded = expanded + path
        scope.launch { load(path) }
    }

    /** Opens the tree on [path] inside [volume], expanding its parents, and selects it. */
    fun openTo(volume: String, path: String) {
        root = volume; error = null
        scope.launch {
            val chain = listOf(volume) + ancestorsOf(volume, path)
            chain.map { async { load(it) } }.awaitAll()
            expanded = chain.drop(1).toSet(); selected = path; reveal = true
        }
    }

    /** Adds "New folder" (or "New folder (1)"…) inside the selection and selects it. */
    fun createFolder() {
        val parent = selected ?: root ?: return
        scope.launch {
            val made = runCatching { withContext(Dispatchers.IO) { availableFile(File(parent), "New folder", true).also { check(it.mkdir()) { "Couldn't create a folder here" } } } }
                .onFailure { error = it.message }.getOrNull() ?: return@launch
            AppServices.files.changed()
            load(parent, fresh = true)
            if (parent != root) expanded = expanded + parent
            selected = made.path; reveal = true
        }
    }
}
