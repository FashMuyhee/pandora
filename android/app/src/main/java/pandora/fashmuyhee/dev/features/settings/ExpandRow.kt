package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Settings-style row that opens its details in place (What's new, Privacy, licences).
 *
 * @param icon Leading icon well; licence rows have none.
 * @param trailing Right-aligned mono label, such as a licence id.
 */
@Composable internal fun ExpandRow(title: String, open: Boolean, onToggle: () -> Unit, sub: String? = null, icon: String? = null, trailing: String? = null, last: Boolean = false, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Column(Modifier.fillMaxWidth().drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }) {
        Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).clickable(role = Role.Button, onClick = onToggle).semantics { stateDescription = if (open) "Expanded" else "Collapsed" }
            .padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            if (icon != null) IconWell(icon, 36.dp, 10.dp, c.raised, c.text, iconSize = 18.dp)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, style = PandoraType.body)
                if (sub != null) Text(sub, style = PandoraType.caption, color = c.tertiary)
            }
            if (trailing != null) Text(trailing, style = PandoraType.code, color = c.secondary)
            PandoraIcon("chevronDown", Modifier.size(18.dp).rotate(if (open) 180f else 0f), c.tertiary)
        }
        if (open) Column(Modifier.padding(start = 16.dp, end = 16.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(8.dp), content = content)
    }
}
