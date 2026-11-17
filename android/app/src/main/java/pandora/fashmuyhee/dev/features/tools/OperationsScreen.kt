package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*
import java.util.Calendar

/** Titled group of queue rows with its count ("Queued 2"); nothing is drawn while empty. */
@Composable private fun JobSection(title: String, count: Int, content: @Composable ColumnScope.() -> Unit) {
    if (count == 0) return
    val c = LocalPandoraColors.current
    Column {
        Row(Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 2.dp)) {
            Text(title, Modifier.weight(1f).semantics { heading() }, style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold), color = c.secondary)
            Text(count.toString(), style = PandoraType.code, color = c.tertiary)
        }
        content()
    }
}

/** Operations: the running copy or move, then queued, paused and today's finished jobs, and archive tasks. */
@Composable internal fun OperationsScreen(app: AppViewModel) {
    val c = LocalPandoraColors.current
    val jobs by AppServices.transfers.jobs.collectAsState()
    val archives by produceState<List<Pair<String, ArchiveProgress>>>(emptyList()) { while (true) { value = ArchiveTasks.all(); delay(400) } }
    val today = remember { Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0) }.timeInMillis }
    val active = jobs.firstOrNull { it.state == "running" } ?: jobs.firstOrNull { it.state == "paused" && it.started > 0 }
    val queued = jobs.filter { it.state == "queued" }
    val paused = jobs.filter { it.state == "paused" && it != active }
    val finished = jobs.filter { it.state in setOf("done", "failed", "cancelled") && it.finished >= today }.sortedByDescending { it.finished }
    val busy = listOfNotNull(active).size + queued.size
    val summary = if (busy == 0 && paused.isEmpty()) "All caught up" else listOfNotNull(if (active?.state == "running") "1 running" else null, queued.size.takeIf { it > 0 }?.let { "$it queued" }, (paused.size + if (active?.state == "paused") 1 else 0).takeIf { it > 0 }?.let { "$it paused" }).joinToString(" · ")
    fun open(job: TransferJob) = app.navigator.open(Destination("job", job.id))
    fun verb(job: TransferJob) = if (job.move) "Move" else "Copy"
    val pausable = jobs.filter { it.state in setOf("running", "queued") }
    PageScaffold("Operations", onBack = { app.navigator.back() }, parent = "Tools", subtitle = summary, gap = 0.dp, actions = {
        if (pausable.isNotEmpty() || paused.isNotEmpty()) Text(if (pausable.isNotEmpty()) "Pause all" else "Resume all", Modifier.clickable {
            if (pausable.isNotEmpty()) pausable.forEach { AppServices.transfers.pause(it.id) } else jobs.filter { it.state == "paused" }.forEach { AppServices.transfers.resume(it.id) }
        }.padding(horizontal = 14.dp, vertical = 8.dp), style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold))
    }) {
        item { Box(Modifier.padding(top = 16.dp)) { if (active != null) ActiveJobCard(active, { if (active.state == "paused") AppServices.transfers.resume(active.id) else AppServices.transfers.pause(active.id) }, { AppServices.transfers.cancel(active.id) }) { open(active) } else NothingRunning() } }
        item { JobSection("Queued", queued.size) { queued.forEachIndexed { i, job ->
            JobRow("${verb(job)} ${job.title}", "Waiting · ${if (job.bytesTotal > 0) formatBytes(job.bytesTotal) else plural(job.items.size, "item")}", if (job.move) "move" else "copy", c.secondary, c.control, { open(job) }, i < queued.lastIndex, action = Triple("close", "Remove from queue") { AppServices.transfers.remove(job.id) })
        } } }
        item { JobSection("Paused", paused.size) { paused.forEachIndexed { i, job ->
            JobRow("${verb(job)} ${job.title}", if (job.bytesTotal > 0) "Paused · ${formatBytes(job.bytesDone)} of ${formatBytes(job.bytesTotal)}" else "Paused · ${plural(job.items.size, "item")}", if (job.move) "move" else "copy", c.secondary, c.control, { open(job) }, i < paused.lastIndex, action = Triple("play", "Resume") { AppServices.transfers.resume(job.id) })
        } } }
        item { JobSection("Finished today", finished.size) { finished.forEachIndexed { i, job ->
            val (icon, fg, bg) = when (job.state) { "done" -> Triple("check", c.success, c.successSoft); "failed" -> Triple("warn", c.danger, c.dangerSoft); else -> Triple("stopped", c.secondary, c.control) }
            val meta = when (job.state) { "done" -> "${formatBytes(job.bytesTotal)} · ${formatDate(job.finished)}"; "failed" -> "${job.error.ifBlank { "Failed" }} · ${formatDate(job.finished)}"; else -> "Cancelled · ${formatCount(job.filesDone)} of ${plural(job.filesTotal, "file")} · ${formatDate(job.finished)}" }
            JobRow(if (job.state == "cancelled") "${if (job.move) "Moving" else "Copying"} ${job.title}" else "${if (job.move) "Moved" else "Copied"} ${job.title}", meta, icon, fg, bg, { open(job) }, i < finished.lastIndex, metaColor = if (job.state == "failed") c.danger else null, link = true)
        } } }
        item { JobSection("Archives", archives.size) { archives.forEachIndexed { i, (id, progress) ->
            val task = progress.snapshot()
            JobRow(progress.label, "${task.state.name.lowercase().replaceFirstChar { it.uppercase() }} · ${(progress.fraction * 100).toInt()}%", "archive", c.secondary, c.control, {}, i < archives.lastIndex,
                metaColor = if (task.error.isNotBlank()) c.danger else null, action = if (task.state == TaskState.RUNNING) Triple("close", "Cancel") { AppServices.archives.cancelTask(id) } else null)
        } } }
    }
}
