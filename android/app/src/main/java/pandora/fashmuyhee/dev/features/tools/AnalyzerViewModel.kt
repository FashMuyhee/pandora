package pandora.fashmuyhee.dev.features.tools

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import java.io.File

/** A real child folder or file and its dominant storage category. */
internal data class UsageNode(val path: String, val name: String, val size: Long, val directory: Boolean, val category: String, val children: List<UsageNode> = emptyList())
/**
 * Prepared analyzer data for its breakdown, map and largest-item sections.
 *
 * @property folders Where space sits on the whole volume (not just [path]), largest first.
 * @property byType Bytes and file count per category on the whole volume.
 */
internal data class AnalyzerState(val path: String = "", val nodes: List<UsageNode> = emptyList(), val categories: Map<String, Long> = emptyMap(), val biggest: List<FileItem> = emptyList(), val total: Long = 0, val folders: List<FolderSize> = emptyList(), val files: Int = 0, val byType: Map<String, Pair<Long, Int>> = emptyMap())
/** Rolls the native index into child sizes without recursively touching disk on the UI thread. */
internal class AnalyzerViewModel : ViewModel() {
    val path = MutableStateFlow(AppServices.files.root)
    val state = combine(AppServices.files.entries, path) { files, root ->
        val prefix = root.trimEnd('/') + "/"
        val under = files.filter { it.path.startsWith(prefix) }
        fun nodes(parent: String, items: List<FileItem>, depth: Int): List<UsageNode> = items.groupBy { it.path.removePrefix(parent.trimEnd('/') + "/").substringBefore('/') }.map { (name, group) ->
            val nodePath = "${parent.trimEnd('/')}/$name"
            val directory = group.any { it.path != nodePath }
            UsageNode(nodePath, name, group.sumOf { it.size }, directory, group.groupBy { it.category }.maxByOrNull { it.value.sumOf { entry -> entry.size } }?.key ?: "other", if (directory && depth > 0) nodes(nodePath, group, depth - 1) else emptyList())
        }.sortedByDescending { it.size }
        AnalyzerState(root, nodes(root, under, 1), under.groupBy { it.category }.mapValues { it.value.sumOf { item -> item.size } }, under.sortedByDescending { it.size }.take(6), under.sumOf { it.size },
            biggestFolders(files, AppServices.files.root, 8), files.count { !it.directory && it.path.startsWith(AppServices.files.root + "/") },
            files.filter { !it.directory && it.path.startsWith(AppServices.files.root + "/") }.groupBy { it.category }.mapValues { (_, items) -> items.sumOf { it.size } to items.size })
    }.flowOn(Dispatchers.Default).stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), AnalyzerState(path.value))
    fun parent() { if (path.value != AppServices.files.root) path.value = File(path.value).parent ?: AppServices.files.root }
}
