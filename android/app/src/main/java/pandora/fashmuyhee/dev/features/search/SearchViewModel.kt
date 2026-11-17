package pandora.fashmuyhee.dev.features.search

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.withContext
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.features.browser.kindTitle
import java.util.Calendar

/** Optional constraints from the original Search screen. */
internal enum class SearchFilter(val off: String, val on: String) {
    Type("Type", "Images, Docs"),
    Date("Any time", "This month"),
    Size("Any size", "Over 1 MB"),
    Location("Everywhere", "This folder"),
}

/** Groups in the order used by the search results list. */
internal enum class SearchGroup(val title: String) {
    Images("Images"), Documents("Documents"), Folders("Folders"), Other("Everything else")
}

/** Results for a specific query and filter selection. */
internal data class SearchResults(
    val query: String,
    val filters: Set<SearchFilter>,
    val groups: Map<SearchGroup, List<FileItem>>,
    val elapsedMs: Long,
    val truncated: Boolean,
)

/** Debounces indexed filename search and prepares the bounded, grouped results on a worker thread. */
@OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
internal class SearchViewModel(private val folder: String) : ViewModel() {
    val query = MutableStateFlow("")
    val filters = MutableStateFlow(if (folder.isBlank()) emptySet() else setOf(SearchFilter.Location))
    val scanning = AppServices.files.scanning
    val indexError = AppServices.files.error
    val hasAccess get() = AppServices.storage.hasAllFilesAccess()

    val results = combine(query, filters, AppServices.files.entries, AppServices.files.revision) { text, active, _, _ ->
        text.trim() to active
    }.transformLatest { (text, active) ->
        if (text.isBlank() || !hasAccess) {
            emit(null)
        } else {
            delay(90)
            emit(withContext(Dispatchers.Default) { find(text, active) })
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), null)

    /** Toggles the supplied constraint without discarding the query. */
    fun toggle(filter: SearchFilter) {
        filters.update { if (filter in it) it - filter else it + filter }
    }

    private fun find(text: String, active: Set<SearchFilter>): SearchResults {
        val started = System.nanoTime()
        val root = if (SearchFilter.Location in active) folder else AppServices.files.root
        val matches = AppServices.files.search(text, root, limit = 501)
        val monthStart = Calendar.getInstance().apply {
            set(Calendar.DAY_OF_MONTH, 1)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis
        val grouped = matches.take(500).mapNotNull { file ->
            val group = when {
                file.directory -> SearchGroup.Folders
                file.kind == "image" -> SearchGroup.Images
                kindTitle(file.kind) == "Docs" -> SearchGroup.Documents
                else -> SearchGroup.Other
            }
            if (SearchFilter.Type in active && group !in setOf(SearchGroup.Images, SearchGroup.Documents)) return@mapNotNull null
            if (SearchFilter.Date in active && file.modified < monthStart) return@mapNotNull null
            if (SearchFilter.Size in active && (file.directory || file.size < 1_000_000)) return@mapNotNull null
            group to file
        }.groupBy({ it.first }, { it.second })
        return SearchResults(text, active, grouped, (System.nanoTime() - started) / 1_000_000, matches.size > 500)
    }
}
