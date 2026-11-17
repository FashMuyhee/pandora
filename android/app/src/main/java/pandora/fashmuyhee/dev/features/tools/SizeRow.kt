package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/**
 * Analyzer row with a size and a bar under it (breakdown, biggest folders and files).
 *
 * @param share Bar length as a share of the section's biggest row, from 0 to 1.
 * @param onClick Makes the row pressable; app data and system rows have none.
 */
@Composable internal fun SizeRow(leading: @Composable () -> Unit, title: String, sub: String, bytes: Long, share: Float, color: Color, onClick: (() -> Unit)?, last: Boolean) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Row(Modifier.fillMaxWidth().then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
        .clearAndSetSemantics { contentDescription = "$title, ${formatBytes(bytes)}, $sub"; if (onClick != null) role = Role.Button }
        .drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        leading()
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(title, Modifier.weight(1f), style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(formatBytes(bytes), style = PandoraType.code)
            }
            Text(sub, style = PandoraType.caption, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Box(Modifier.padding(top = 4.dp).fillMaxWidth().height(4.dp).background(c.raised, CircleShape)) {
                Box(Modifier.fillMaxWidth(share.coerceIn(.015f, 1f)).fillMaxHeight().background(color, CircleShape))
            }
        }
    }
}
