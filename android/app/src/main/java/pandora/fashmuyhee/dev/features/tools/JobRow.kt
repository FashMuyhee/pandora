package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * 60 dp queue row: tinted icon, title, mono meta line and an optional trailing action.
 *
 * @param action Round icon button (icon name and spoken label), or null.
 * @param link Shows a "View" pill that does the same as tapping the row.
 */
@Composable internal fun JobRow(name: String, meta: String, icon: String, fg: Color, bg: Color, onClick: () -> Unit, separator: Boolean, metaColor: Color? = null, action: Triple<String, String, () -> Unit>? = null, link: Boolean = false) {
    val c = LocalPandoraColors.current
    val line = c.separator
    Row(Modifier.fillMaxWidth().height(60.dp).clickable(onClick = onClick).drawBehind { if (separator) drawRect(line, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) },
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        IconWell(icon, 40.dp, 12.dp, bg, fg, iconSize = 19.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(name, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(meta, style = PandoraType.code, color = metaColor ?: c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        if (action != null) Box(Modifier.size(36.dp).clip(CircleShape).background(c.control).clickable(onClick = action.third).semantics { contentDescription = action.second; role = Role.Button }, contentAlignment = Alignment.Center) {
            PandoraIcon(action.first, Modifier.size(16.dp), c.text, strokeWidth = 2f)
        }
        if (link) Row(Modifier.height(34.dp).clip(CircleShape).background(c.control).clickable(onClick = onClick).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            Text("View", style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold))
            PandoraIcon("chevronRight", Modifier.size(14.dp), c.secondary, strokeWidth = 2f)
        }
    }
}
