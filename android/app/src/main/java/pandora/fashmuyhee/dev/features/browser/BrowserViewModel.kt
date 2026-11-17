package pandora.fashmuyhee.dev.features.browser

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import org.json.JSONObject
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import java.io.File

/** Persisted folder/collection presentation, retaining the previous JSON field names. */
internal data class ViewOptions(val layout: String = "list", val sort: String = "modified", val order: String = "a", val group: String = "none", val foldersFirst: Boolean = true, val showHidden: Boolean = false) {
    fun json() = JSONObject().put("layout", layout).put("sort", sort).put("order", order).put("group", group).put("foldersFirst", foldersFirst).put("showHidden", showHidden)
    companion object {
        fun read(json: JSONObject, collection: Boolean) = ViewOptions(json.optString("layout", "list"), json.optString("sort", "modified"), json.optString("order", "a"), json.optString("group", "none"), json.optBoolean("foldersFirst", true), json.optBoolean("showHidden", collection))
    }
}
/**
 * Fully prepared browser rows and available chips, ready to render without file I/O.
 *
 * @property filters Chip labels with their match counts, "All" first; empty when only one type is present.
 */
internal data class BrowserState(val title: String = "", val subtitle: String = "", val all: List<FileItem> = emptyList(), val items: List<FileItem> = emptyList(), val filters: List<Pair<String, Int>> = emptyList(), val groups: Map<String, List<FileItem>> = emptyMap(), val loading: Boolean = true, val error: String? = null)

/** Loads and transforms a folder, category or search result on a background dispatcher. */
internal class BrowserViewModel(val destination: Destination) : ViewModel() {
    val path = if (destination.screen == "files") AppServices.files.root else destination.path
    val collection = destination.screen == "category"
    val search = destination.screen == "search"
    private val settings = AppServices.settings
    private val optionsKey = if (collection) "view.category.$path" else "view.folders"
    val options = MutableStateFlow(loadOptions())
    val filter = MutableStateFlow("All")
    val query = MutableStateFlow("")
    private val mutableState = MutableStateFlow(BrowserState())
    val state = mutableState.asStateFlow()
    init {
        viewModelScope.launch {
            combine(AppServices.files.entries, AppServices.files.revision, settings.revision, options, filter, query) { values -> values }.collectLatest {
                mutableState.value = state.value.copy(loading = state.value.all.isEmpty(), error = null)
                try {
                    val result = withContext(Dispatchers.IO) { load() }
                    mutableState.value = result
                } catch (e: CancellationException) { throw e }
                catch (e: Exception) { mutableState.value = state.value.copy(loading = false, error = e.message ?: "Couldn't read files") }
            }
        }
    }
    private fun loadOptions(): ViewOptions {
        val default = settings.obj("view.default")
        val saved = if (collection) settings.obj(optionsKey) else settings.obj(optionsKey).optJSONObject(path) ?: default
        val result = ViewOptions.read(saved, collection)
        return if (collection && path in setOf("large", "oldDownloads", "installedApks", "screenshots") && !saved.has("sort")) result.copy(sort = "size") else result
    }
    /** Whether this folder keeps its own view rather than following the default. */
    val perFolder: Boolean get() = !collection && settings.obj(optionsKey).has(path)
    /** Saves the view for this location, or as the default for every folder (this one then follows it). */
    fun setOptions(value: ViewOptions, asDefault: Boolean = false) {
        options.value = value
        if (asDefault) { settings.put("view.default", value.json()); if (!collection) settings.put(optionsKey, settings.obj(optionsKey).apply { remove(path) }) }
        else if (collection) settings.put(optionsKey, value.json())
        else settings.put(optionsKey, settings.obj(optionsKey).put(path, value.json()))
    }
    fun refresh() { AppServices.files.changed() }
    private suspend fun load(): BrowserState {
        var all = when {
            search -> AppServices.files.search(query.value, path.ifBlank { AppServices.files.root })
            collection && path == "installedApks" -> {
                val apks = AppServices.files.collection("apps")
                val installed = AppServices.apps.installedApkFiles(apks.map { it.path }.toTypedArray()).await().toSet()
                apks.filter { it.path in installed }
            }
            collection -> AppServices.files.collection(path, destination.extra)
            else -> AppServices.files.list(path)
        }
        val view = options.value
        if (!view.showHidden) all = all.filterNot { it.name.startsWith('.') || (collection && it.path.split('/').any { segment -> segment.startsWith('.') }) }
        val locationChips = collection && path in setOf("photos", "videos", "audio", "documents", "apps", "archives", "other", "installedApks", "screenshots")
        fun chip(item: FileItem) = if (locationChips) sourceOf(item.path) else kindTitle(item.kind)
        val counts = all.groupingBy(::chip).eachCount()
        val types = if (locationChips) counts.keys.sorted() else typeOrder.filter { it in counts }
        val filters = if (types.size > 1) listOf("All" to all.size) + types.map { it to counts.getValue(it) } else emptyList()
        val active = filter.value.takeIf { f -> filters.any { it.first == f } } ?: "All"
        val selected = if (active == "All") all else all.filter { chip(it) == active }
        val sorted = sortedFiles(selected, view)
        val grouped = if (view.group == "none") emptyMap() else sorted.groupBy { item -> when (view.group) {
            "type" -> kindTitle(item.kind); "source" -> sourceOf(item.path); "size" -> when { item.size >= 1_000_000_000 -> "Over 1 GB"; item.size >= 100_000_000 -> "100 MB to 1 GB"; item.size >= 10_000_000 -> "10 to 100 MB"; else -> "Under 10 MB" }
            else -> formatDate(item.modified)
        } }
        val title = when {
            search -> "Search"; collection && path == "tagged" -> settings.obj("files.tags").optJSONArray("tags")?.let { tags -> (0 until tags.length()).mapNotNull { tags.optJSONObject(it) }.find { it.optString("id") == destination.extra }?.optString("name") } ?: "Tagged"
            collection -> collectionTitle(path); path == AppServices.files.root -> "Internal storage"
            path.startsWith("content://") -> destination.extra.ifBlank { "Folder" }; else -> File(path).name
        }
        return BrowserState(title, "${plural(all.size, "item")} · ${formatBytes(all.sumOf { it.size })}", all, sorted, filters, grouped, false)
    }
}

/** Sorts entries stably with the previous newest/largest-first order semantics. */
internal fun sortedFiles(items: List<FileItem>, view: ViewOptions): List<FileItem> {
    val comparator = when (view.sort) {
        "size" -> compareByDescending<FileItem> { it.size }; "modified" -> compareByDescending { it.modified }; "created" -> compareByDescending { it.created }
        "kind" -> compareBy { it.kind }; else -> compareBy(String.CASE_INSENSITIVE_ORDER) { it.name }
    }
    val ordered = items.sortedWith(if (view.order == "b") comparator.reversed() else comparator)
    return if (view.foldersFirst) ordered.sortedBy { !it.directory } else ordered
}
/** Type chips in the original order. */
private val typeOrder = listOf("Folders", "Images", "Videos", "Audio", "Docs", "Apps", "Archives", "Other")
/** Existing display titles for file-type chips. */
internal fun kindTitle(kind: String) = mapOf("folder" to "Folders", "image" to "Images", "video" to "Videos", "audio" to "Audio", "apk" to "Apps", "archive" to "Archives", "doc" to "Docs", "pdf" to "Docs", "sheet" to "Docs")[kind] ?: "Other"
/** Existing collection names. */
internal fun collectionTitle(kind: String) = mapOf("photos" to "Photos", "videos" to "Videos", "audio" to "Audio", "documents" to "Documents", "apps" to "APKs", "archives" to "Archives", "large" to "Large files", "recent" to "Recent", "favourites" to "Favourites", "oldDownloads" to "Old downloads", "installedApks" to "Installed APKs", "screenshots" to "Old screenshots", "thumbnails" to "Thumbnail caches")[kind] ?: "Files"
/** Derives the location chips used by category screens, including WhatsApp media. */
internal fun sourceOf(path: String): String = when {
    path.contains("com.whatsapp.w4b") -> "WhatsApp Business"; path.contains("WhatsApp", true) || path.contains("com.whatsapp") -> "WhatsApp"
    path.contains("/DCIM/Camera/") -> "Camera"; path.contains("/Download/") -> "Downloads"
    // A file at the top of a volume would otherwise be labelled with the volume's last segment ("0").
    File(path).parent == AppServices.files.root -> "Internal"
    else -> File(path).parentFile?.name ?: "Storage"
}
