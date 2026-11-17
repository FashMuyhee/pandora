package pandora.fashmuyhee.dev.features.home

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import org.json.JSONObject
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.StorageVolumeInfo
import pandora.fashmuyhee.dev.data.objects
import java.io.File

/** One category's indexed count, byte total and most recent file. */
internal data class CategorySummary(val name: String, val count: Int, val bytes: Long, val latest: FileItem?)
/** A tag in use, with its colour and how many files carry it. */
internal data class TagSummary(val id: String, val name: String, val color: String, val count: Int)

/**
 * Prepared Home content from actual storage and the existing saved shortcuts.
 *
 * @property scanned False until the first storage walk has produced category totals.
 * @property files Every indexed file on internal storage, for "Scanned … · N files".
 */
internal data class HomeState(
    val volumes: List<StorageVolumeInfo> = emptyList(), val categories: List<CategorySummary> = emptyList(),
    val recent: List<FileItem> = emptyList(), val favourites: List<FileItem> = emptyList(), val pins: List<FileItem> = emptyList(),
    val tags: List<TagSummary> = emptyList(), val scanning: Boolean = false, val scanned: Boolean = false, val error: String? = null, val files: Int = 0,
) {
    /** Totals for one category ("photos", "audio"…), if scanned. */
    fun category(name: String) = categories.find { it.name == name }
}

/** Derives Home summaries off the main thread and observes settings and mounted storage. */
internal class HomeViewModel : ViewModel() {
    val state = combine(AppServices.files.entries, AppServices.files.scanning, AppServices.settings.revision, AppServices.files.error) { entries, scanning, _, error ->
        val settings = AppServices.settings
        val root = AppServices.files.root + "/"
        val categories = listOf("photos", "videos", "documents", "audio", "apps", "archives").map { kind ->
            val matches = entries.filter { it.category == kind && it.path.startsWith(root) }
            CategorySummary(kind, matches.size, matches.sumOf { it.size }, matches.maxByOrNull { it.modified })
        }
        HomeState(AppServices.storage.getVolumes().toList(), categories, AppServices.files.collection("recent").take(3),
            settings.favourites().mapNotNull { path -> entries.find { it.path == path } }.take(6),
            settings.pins().map(::File).filter { it.exists() }.map(::fileItem), tagSummaries(settings.obj("files.tags")),
            scanning, entries.isNotEmpty() || !scanning, error, entries.count { !it.directory && it.path.startsWith(root) })
    }.flowOn(Dispatchers.IO).stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), HomeState())

    /** Tags that at least one file carries, in their saved order, with per-tag file counts. */
    private fun tagSummaries(data: JSONObject): List<TagSummary> {
        val counts = (data.optJSONArray("items")?.objects() ?: emptyList()).flatMap { item ->
            item.optJSONArray("tags")?.let { array -> (0 until array.length()).map { array.optString(it) } } ?: emptyList()
        }.groupingBy { it }.eachCount()
        return (data.optJSONArray("tags")?.objects() ?: emptyList()).mapNotNull { tag ->
            val id = tag.optString("id")
            counts[id]?.let { TagSummary(id, tag.optString("name"), tag.optString("color", "#6FE0CF"), it) }
        }
    }
}
