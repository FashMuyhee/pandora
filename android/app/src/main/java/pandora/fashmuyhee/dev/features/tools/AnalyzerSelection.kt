package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.features.home.categoryColor
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/**
 * The selected map block: size and share of the level, with Open (folders) or Show in Files (files).
 *
 * @param total Bytes of the level on screen, for the percentage.
 */
@Composable internal fun AnalyzerSelection(node: UsageNode, total: Long, levelName: String, onOpen: () -> Unit, onShow: () -> Unit) {
    val c = LocalPandoraColors.current
    val share = if (total > 0) (node.size * 100 / total) else 0
    val shape = RoundedCornerShape(20.dp)
    Row(Modifier.fillMaxWidth().background(c.surface, shape).border(1.dp, c.border, shape).padding(start = 16.dp, end = 12.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        StatusDot(categoryColor(node.category), 10.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(node.name, style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold), maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("${formatBytes(node.size)} · $share% of $levelName", style = PandoraType.code, color = c.secondary, maxLines = 1)
        }
        PandoraButton(if (node.directory) onOpen else onShow, Modifier.height(40.dp).widthIn(min = 84.dp), secondary = !node.directory) {
            Text(if (node.directory) "Open" else "Show in Files")
        }
    }
}
