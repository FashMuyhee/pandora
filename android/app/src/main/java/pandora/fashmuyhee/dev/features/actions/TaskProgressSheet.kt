package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*

/** Displays real archive/vault background progress and cancellation until the task finishes. */
@Composable internal fun TaskProgressSheet(state: ActionState, app: AppViewModel) {
    val task by produceState<ArchiveTask?>(null, state.folder) {
        while (true) { value = AppServices.archives.getTask(state.folder); if (value?.state != TaskState.RUNNING) break; delay(200) }
        AppServices.files.changed()
    }
    SheetFrame(when (task?.state) { TaskState.DONE -> "Finished"; TaskState.CANCELLED -> "Cancelled"; TaskState.FAILED -> "Couldn't finish"; else -> "Working on files" }, state, app::dismissSheet) {
        val current = task
        if (current == null) CircularProgressIndicator() else {
            Text(current.currentName, style = PandoraType.body)
            LinearProgressIndicator({ if (current.bytesTotal > 0) (current.bytesDone / current.bytesTotal).toFloat().coerceIn(0f, 1f) else 0f }, Modifier.fillMaxWidth())
            Text("${formatBytes(current.bytesDone)} of ${formatBytes(current.bytesTotal)} · ${current.entriesDone.toInt()} of ${current.entriesTotal.toInt()} items", style = PandoraType.caption)
            if (current.error.isNotBlank()) Text(current.error, color = LocalPandoraColors.current.danger)
            if (current.state == TaskState.RUNNING) OutlinedButton({ AppServices.archives.cancelTask(state.folder) }) { Text("Cancel") }
            else Button(app::dismissSheet) { Text("Done") }
        }
    }
}
