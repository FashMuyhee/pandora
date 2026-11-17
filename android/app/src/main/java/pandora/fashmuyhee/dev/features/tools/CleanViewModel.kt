package pandora.fashmuyhee.dev.features.tools

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*

/** A reviewable cleanup group containing real candidate files. */
internal data class CleanGroup(val key: String, val title: String, val icon: String, val items: List<FileItem>)
/** Cleanup candidates and the user's explicit per-group and per-file inclusion choices. */
internal class CleanViewModel : ViewModel() {
    val groups = MutableStateFlow<List<CleanGroup>>(emptyList())
    /** Groups the Clean button covers; large files are personal, so they start excluded. */
    val included = MutableStateFlow(setOf("duplicates", "oldDownloads", "installedApks", "screenshots", "thumbnails"))
    val excluded = MutableStateFlow<Set<String>>(emptySet())
    val loading = MutableStateFlow(false)
    val error = MutableStateFlow("")
    init {
        viewModelScope.launch {
            combine(AppServices.files.entries, DuplicatesRepository.state) { files, duplicates -> files to duplicates }.collectLatest { (files, duplicates) ->
                withContext(Dispatchers.IO) {
                    loading.value = true
                    try {
                        val apks = AppServices.files.collection("apps")
                        val installed = AppServices.apps.installedApkFiles(apks.map { it.path }.toTypedArray()).await().toSet()
                        val existing = files.map { it.path }.toSet()
                        val duplicateFiles = duplicates.groups.flatMap { group -> group.files.filter { it.path in existing }.drop(1) }
                        groups.value = listOf(CleanGroup("duplicates", "Duplicates", "duplicates", duplicateFiles), CleanGroup("large", "Large files", "largeFiles", AppServices.files.collection("large")),
                            CleanGroup("oldDownloads", "Old downloads", "download", AppServices.files.collection("oldDownloads")), CleanGroup("installedApks", "Installed APKs", "apk", apks.filter { it.path in installed }),
                            CleanGroup("screenshots", "Screenshots", "image", AppServices.files.collection("screenshots")),
                            CleanGroup("thumbnails", "Thumbnail caches", "gallery", AppServices.files.collection("thumbnails")))
                    } catch (e: CancellationException) { throw e } catch (e: Exception) { error.value = e.message ?: "Couldn't scan cleanup candidates" }
                    finally { loading.value = false }
                }
            }
        }
    }
    fun toggleGroup(key: String) { included.value = if (key in included.value) included.value - key else included.value + key }
    fun toggleFile(path: String) { excluded.value = if (path in excluded.value) excluded.value - path else excluded.value + path }
    fun selected() = groups.value.filter { it.key in included.value }.flatMap { it.items }.filterNot { it.path in excluded.value }.distinctBy { it.path }
    fun scan() { DuplicatesRepository.start(AppServices.files.entries.value) }
    /**
     * Bar segments: one per included group in order, then the excluded remainder.
     *
     * @return Pairs of weight and whether the segment is the remainder.
     */
    fun bar(): List<Pair<Float, Boolean>> {
        val all = groups.value
        val total = all.sumOf { group -> group.items.sumOf { it.size } }.coerceAtLeast(1).toFloat()
        val on = all.filter { it.key in included.value && it.items.isNotEmpty() }.map { group -> group.items.sumOf { it.size } / total to false }
        val off = all.filterNot { it.key in included.value }.sumOf { group -> group.items.sumOf { it.size } } / total
        return on + (maxOf(off, if (on.isEmpty()) 1f else 0f) to true)
    }
}
