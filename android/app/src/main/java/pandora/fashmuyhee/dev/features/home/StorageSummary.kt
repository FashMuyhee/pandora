package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Home storage block: big used figure, category bar, free-space line, legend and other volumes.
 *
 * @param onTools Opens Tools (the bar's target). @param onClean Opens Clean ("Free up space").
 */
@Composable internal fun StorageSummary(state: HomeState, onTools: () -> Unit, onClean: () -> Unit) {
    val c = LocalPandoraColors.current
    val primary = state.volumes.firstOrNull { it.isPrimary }
    val total = primary?.totalBytes ?: 0.0
    val free = primary?.freeBytes ?: 0.0
    val used = (total - free).coerceAtLeast(0.0)
    val (figure, unit) = splitBytes(used)
    val segments = buildSegments(state, used)
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Internal storage", style = PandoraType.subhead.copy(letterSpacing = .2.sp), color = c.secondary)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(figure, Modifier.alignByBaseline(), style = PandoraType.display)
            Text("$unit of ${formatBytes(total)}", Modifier.alignByBaseline(), style = PandoraType.body.copy(fontSize = 17.sp), color = c.secondary)
        }
        StorageBar(segments, free, total, onTools)
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("${formatBytes(free)} free${if (state.scanning) " · scanning…" else ""}", Modifier.weight(1f), style = PandoraType.caption, color = c.secondary)
            Text("Free up space", Modifier.clickable(onClick = onClean).semantics { role = Role.Button }, style = PandoraType.caption.copy(fontWeight = FontWeight.Medium), color = c.accent)
        }
        if (state.scanned) StorageLegend(segments)
        state.volumes.filterNot { it.isPrimary }.forEach { VolumeCard(it) }
    }
}
