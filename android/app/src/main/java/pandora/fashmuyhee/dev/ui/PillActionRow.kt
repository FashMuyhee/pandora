package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp

/**
 * Grouped row with an icon well, a title over a status line and a small pill button (Export, Restore).
 *
 * @param error Shows the status line in the danger colour.
 * @param done Shows the button as a green confirmation instead of the accent action.
 */
@Composable internal fun PillActionRow(icon: String, title: String, sub: String, action: String, onClick: () -> Unit, error: Boolean = false, enabled: Boolean = true, done: Boolean = false, last: Boolean = false) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Row(Modifier.fillMaxWidth().heightIn(min = 66.dp).drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        IconWell(icon, 36.dp, 10.dp, c.raised, c.text, iconSize = 18.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = PandoraType.body)
            Text(sub, style = PandoraType.caption, color = if (error) c.danger else c.tertiary, maxLines = 2)
        }
        Box(Modifier.height(34.dp).alpha(if (enabled) 1f else .4f).clip(CircleShape).background(if (done) c.successSoft else c.accent)
            .clickable(enabled = enabled, role = Role.Button, onClick = onClick).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
            Text(action, style = PandoraType.callout, color = if (done) c.success else c.onAccent)
        }
    }
}
