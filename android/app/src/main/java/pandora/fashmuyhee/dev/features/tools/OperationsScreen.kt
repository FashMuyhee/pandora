package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*
import pandora.fashmuyhee.dev.navigation.Destination

/** Real copy/move queue and retained archive jobs, with pause/resume/cancel/retry and details. */
@Composable internal fun OperationsScreen(app: AppViewModel, jobId: String = "") {
    val jobs by AppServices.transfers.jobs.collectAsState()
    val archives by produceState<List<Pair<String, ArchiveProgress>>>(emptyList()) { while (true) { value = ArchiveTasks.all(); delay(400) } }
    val shown = if (jobId.isBlank()) jobs else jobs.filter { it.id == jobId }
    LocationScaffold(if (jobId.isBlank()) "Operations" else shown.firstOrNull()?.title ?: "Operation", "${jobs.count { it.state in setOf("running", "paused", "queued") }} active", { app.navigator.back() }) {
        if (shown.isEmpty() && archives.isEmpty()) item { StatusMessage("No operations", "Copies, moves and archive tasks appear here.", "operations") }
        items(shown, key = { it.id }) { job -> Box(Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) { GroupCard {
            SectionHeading(job.title, if (jobId.isBlank()) "Details" else null, { app.navigator.open(Destination("job", job.id)) })
            Text(job.state.replaceFirstChar { it.uppercase() }, style = PandoraType.body)
            if (job.current.isNotBlank()) Text(job.current, style = PandoraType.caption)
            LinearProgressIndicator({ job.fraction }, Modifier.fillMaxWidth())
            Text("${formatBytes(job.bytesDone)} of ${formatBytes(job.bytesTotal)} · ${job.filesDone} of ${job.filesTotal} files", style = PandoraType.caption, color = LocalPandoraColors.current.secondary)
            if (job.error.isNotBlank()) Text(job.error, color = LocalPandoraColors.current.danger)
            if (jobId.isNotBlank()) job.items.forEach { Text("${it.source}\n${it.destination}", style = PandoraType.caption) }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                when (job.state) {
                    "running", "queued" -> TextButton({ AppServices.transfers.pause(job.id) }) { Text("Pause") }
                    "paused" -> TextButton({ AppServices.transfers.resume(job.id) }) { Text("Resume") }
                    "failed", "cancelled" -> TextButton({ AppServices.transfers.enqueue(job.items, job.move) }) { Text("Retry") }
                }
                if (job.state in setOf("running", "paused", "queued")) TextButton({ AppServices.transfers.cancel(job.id) }) { Text("Cancel") }
                else TextButton({ AppServices.transfers.remove(job.id) }) { Text("Remove") }
            }
        } } }
        if (jobId.isBlank()) items(archives, key = { "archive:${it.first}" }) { (id, progress) ->
            val task = progress.snapshot()
            Box(Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) { GroupCard {
                SectionHeading(progress.label)
                Text(task.state.name.lowercase().replaceFirstChar { it.uppercase() }, style = PandoraType.body)
                Text(task.currentName, style = PandoraType.caption)
                LinearProgressIndicator({ progress.fraction.toFloat().coerceIn(0f, 1f) }, Modifier.fillMaxWidth())
                if (task.error.isNotBlank()) Text(task.error, color = LocalPandoraColors.current.danger)
                if (task.state == TaskState.RUNNING) TextButton({ AppServices.archives.cancelTask(id) }) { Text("Cancel") }
            } }
        }
    }
}
