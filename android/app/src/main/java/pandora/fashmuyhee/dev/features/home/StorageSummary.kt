package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Every slice keeps a sliver of width so tiny categories stay visible. */
private const val MIN_SHARE = 0.006f

/**
 * Home storage block: big used figure, category bar, free-space line, legend and other volumes.
 *
 * @param onTools Opens Tools (the bar's target). @param onClean Opens Clean ("Free up space").
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun StorageSummary(state: HomeState, onTools: () -> Unit, onClean: () -> Unit) {
    val c = LocalPandoraColors.current
    val primary = state.volumes.firstOrNull { it.isPrimary }
    val total = primary?.totalBytes ?: 0.0
    val free = primary?.freeBytes ?: 0.0
    val used = (total - free).coerceAtLeast(0.0)
    val (figure, unit) = splitBytes(used)
    val segments = buildSegments(state, used)
    fun share(bytes: Double) = (if (total > 0) (bytes / total).toFloat() else 0f).coerceAtLeast(MIN_SHARE)
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Internal storage", style = PandoraType.subhead.copy(letterSpacing = .2.sp), color = c.secondary)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(figure, Modifier.alignByBaseline(), style = PandoraType.display)
            Text("$unit of ${formatBytes(total)}", Modifier.alignByBaseline(), style = PandoraType.body.copy(fontSize = 17.sp), color = c.secondary)
        }
        val label = "Storage breakdown: ${segments.joinToString { "${it.label} ${formatBytes(it.bytes)}" }}, ${formatBytes(free)} free"
        Row(Modifier.fillMaxWidth().height(6.dp).clickable(onClick = onTools).clearAndSetSemantics { contentDescription = label; role = Role.Button }, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            segments.forEach { Box(Modifier.weight(share(it.bytes)).fillMaxHeight().background(it.color, RoundedCornerShape(3.dp))) }
            Box(Modifier.weight(share(free)).fillMaxHeight().background(c.free, RoundedCornerShape(3.dp)))
        }
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("${formatBytes(free)} free${if (state.scanning) " · scanning…" else ""}", Modifier.weight(1f), style = PandoraType.caption, color = c.secondary)
            Text("Free up space", Modifier.clickable(onClick = onClean).semantics { role = Role.Button }, style = PandoraType.caption.copy(fontWeight = androidx.compose.ui.text.font.FontWeight.Medium), color = c.accent)
        }
        if (state.scanned) FlowRow(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
            segments.forEach { segment -> Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                StatusDot(segment.color)
                Text("${segment.label} ${formatBytes(segment.bytes)}", style = PandoraType.caption, color = c.tertiary)
            } }
        }
        state.volumes.filterNot { it.isPrimary }.forEach { VolumeCard(it) }
    }
}
