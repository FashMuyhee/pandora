package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** "1:48" left at the current speed, or "—" while it is unknown. */
private fun eta(left: Long, speed: Double) = if (speed <= 0) "—" else (left / speed).toLong().let { "${it / 60}:${(it % 60).toString().padStart(2, '0')}" }

/** The job holding the queue: title, state chip, progress, speed, time left, files, Pause and Cancel. */
@Composable internal fun ActiveJobCard(job: TransferJob, onToggle: () -> Unit, onCancel: () -> Unit, onOpen: () -> Unit) {
    val c = LocalPandoraColors.current
    val paused = job.state == "paused"
    val now by produceState(System.currentTimeMillis(), job.bytesDone) { while (true) { value = System.currentTimeMillis(); delay(1000) } }
    // The queue reports bytes, not a rate, so speed is the average since the job started.
    val speed = if (job.started > 0 && now > job.started) job.bytesDone * 1000.0 / (now - job.started) else 0.0
    val shape = RoundedCornerShape(24.dp)
    Column(Modifier.fillMaxWidth().background(c.surface, shape).border(1.dp, c.border, shape).padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(Modifier.clickable(onClick = onOpen), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            IconWell(if (job.move) "move" else "copy", 42.dp, 12.dp, c.accentSoft, c.accent)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("${if (job.move) "Moving" else "Copying"} ${job.title}", style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(job.current.ifBlank { job.items.firstOrNull()?.destination?.substringBeforeLast('/')?.substringAfterLast('/') ?: "" }, style = PandoraType.caption, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Text(if (paused) "Paused" else "Running", Modifier.background(if (paused) c.raised else c.accentSoft, RoundedCornerShape(10.dp)).padding(horizontal = 10.dp, vertical = 4.dp),
                style = PandoraType.caption.copy(fontWeight = FontWeight.SemiBold), color = if (paused) c.secondary else c.accent)
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.fillMaxWidth()) {
                Text("${formatBytes(job.bytesDone)} of ${formatBytes(job.bytesTotal)}", Modifier.weight(1f), style = PandoraType.code.copy(fontSize = 13.sp, lineHeight = 18.sp))
                Text("${(job.fraction * 100).toInt()}%", style = PandoraType.code.copy(fontSize = 13.sp, lineHeight = 18.sp), color = if (paused) c.secondary else c.accent)
            }
            Box(Modifier.fillMaxWidth().height(6.dp).background(c.raised, CircleShape)) { Box(Modifier.fillMaxWidth(job.fraction).fillMaxHeight().background(if (paused) c.tertiary else c.accent, CircleShape)) }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Speed" to if (paused || speed <= 0) "—" else "${formatBytes(speed)}/s", "Time left" to if (paused) "Paused" else eta(job.bytesTotal - job.bytesDone, speed), "Files" to "${formatCount(job.filesDone)}/${formatCount(job.filesTotal)}").forEach { (label, value) ->
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text(label, style = PandoraType.caption, color = c.tertiary); Text(value, style = PandoraType.code.copy(fontSize = 13.sp), color = if (paused && label != "Files") c.tertiary else c.text)
                }
            }
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.weight(1f).height(44.dp).clip(CircleShape).background(if (paused) c.text else c.raised).clickable(role = Role.Button, onClick = onToggle), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
                PandoraIcon(if (paused) "play" else "pause", Modifier.size(16.dp), if (paused) c.ground else c.text, strokeWidth = 2.2f); Text(if (paused) "Resume" else "Pause", style = PandoraType.label, color = if (paused) c.ground else c.text)
            }
            Row(Modifier.weight(1f).height(44.dp).clip(CircleShape).background(c.raised).clickable(role = Role.Button, onClick = onCancel), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
                PandoraIcon("close", Modifier.size(16.dp), c.danger, strokeWidth = 2.2f); Text("Cancel", style = PandoraType.label, color = c.danger)
            }
        }
    }
}
