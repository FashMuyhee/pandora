package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** Wrapping legend under the storage bar: a coloured dot, label and size per segment. */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun StorageLegend(segments: List<Segment>) {
    val c = LocalPandoraColors.current
    FlowRow(horizontalArrangement = Arrangement.spacedBy(14.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        segments.forEach { segment -> Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            StatusDot(segment.color)
            Text("${segment.label} ${formatBytes(segment.bytes)}", style = PandoraType.caption, color = c.tertiary)
        } }
    }
}
