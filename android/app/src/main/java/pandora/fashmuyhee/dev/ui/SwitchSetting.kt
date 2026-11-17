package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp

/**
 * Full-row accessible switch using Pandora's 44 by 26 dp track and 20 dp knob, with a hairline
 * separator under it unless it is the [last] row of its group.
 */
@Composable internal fun SwitchSetting(title: String, subtitle: String, checked: Boolean, onChange: (Boolean) -> Unit, last: Boolean = false) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).toggleable(checked, role = Role.Switch, onValueChange = onChange)
        .drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Column(Modifier.weight(1f).padding(end = 12.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = PandoraType.body)
            if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.caption, color = c.tertiary)
        }
        Box(Modifier.size(44.dp, 26.dp).background(if (checked) c.accent else c.switchOff, CircleShape)
            .border(1.dp, if (checked) c.accent else c.switchBorder, CircleShape)) {
            Box(Modifier.padding(start = if (checked) 22.dp else 2.dp, top = 2.dp).size(20.dp)
                .background(if (checked) c.onAccent else c.tertiary, CircleShape))
        }
    }
}
