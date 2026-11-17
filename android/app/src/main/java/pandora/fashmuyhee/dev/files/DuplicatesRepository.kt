package pandora.fashmuyhee.dev.files

import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

/** Progress and results retained while switching between Clean and Duplicates. */
internal data class DuplicateState(val groups: List<DuplicateGroup> = emptyList(), val running: Boolean = false, val done: Int = 0, val total: Int = 0, val scanned: Boolean = false, val error: String = "")
/** One process-wide cancellable duplicate scan, preserving reviewed keep-copy choices in its screens. */
internal object DuplicatesRepository {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)
    private var job: Job? = null
    val state = MutableStateFlow(DuplicateState())
    fun start(entries: List<FileItem>) {
        if (state.value.running) return
        job = scope.launch {
            state.value = DuplicateState(running = true)
            try {
                val groups = findDuplicates(entries) { done, total -> state.value = state.value.copy(done = done, total = total) }
                state.value = state.value.copy(groups = groups, running = false, scanned = true)
            } catch (e: CancellationException) { state.value = state.value.copy(running = false); throw e }
            catch (e: Exception) { state.value = state.value.copy(running = false, error = e.message ?: "Couldn't scan for duplicates") }
        }
    }
    fun cancel() { job?.cancel() }
}
