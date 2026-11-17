package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.*
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.Phase

/**
 * Runs one or more archive tasks one after another for a sheet's [PhaseButton], polling their
 * progress every 200 ms. Tasks keep running in [ArchiveService] if the sheet is closed, unless
 * [cancel] is called.
 *
 * @property failure Message for the last failed run, or null.
 */
internal class ArchiveJob(private val scope: CoroutineScope) {
    var phase by mutableStateOf(Phase.IDLE); private set
    var progress by mutableFloatStateOf(0f); private set
    var task by mutableStateOf<ArchiveTask?>(null); private set
    var failure by mutableStateOf<String?>(null); private set
    private var running: String? = null

    /**
     * Starts each step in turn, stopping at the first that does not finish.
     *
     * @param steps Each starts a task and returns its id.
     * @param onDone Called after every step finished (also when there were none to run).
     */
    fun run(steps: List<() -> String>, onDone: () -> Unit) {
        if (phase != Phase.IDLE) return
        phase = Phase.WORKING; failure = null; progress = 0f
        scope.launch {
            var last: ArchiveTask? = null
            for ((index, step) in steps.withIndex()) {
                val id = runCatching(step).getOrElse { failure = it.message ?: taskErrorMessage("io"); phase = Phase.IDLE; return@launch }
                running = id
                while (true) {
                    val snapshot = AppServices.archives.getTask(id)
                    task = snapshot; last = snapshot
                    progress = (index + taskFraction(snapshot)) / steps.size
                    if (snapshot == null || snapshot.state != TaskState.RUNNING) break
                    delay(200)
                }
                if (last?.state != TaskState.DONE) break
            }
            running = null
            AppServices.files.changed()
            if (steps.isEmpty() || last?.state == TaskState.DONE) { phase = Phase.DONE; onDone() }
            else { phase = Phase.IDLE; failure = if (last?.state == TaskState.CANCELLED) null else taskErrorMessage(last?.error ?: "") }
        }
    }

    /** Cancels the task in progress, if any. */
    fun cancel() { running?.let(AppServices.archives::cancelTask) }
}
