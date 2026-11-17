package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Radio card in the Delete sheet ("Move to Trash" or "Delete permanently").
 *
 * @param danger Red styling for permanent deletion. @param isDefault Shows a "Default" tag.
 */
@Composable internal fun DeleteModeOption(title: String, subtitle: String, icon: String, selected: Boolean, onClick: () -> Unit, danger: Boolean = false, isDefault: Boolean = false) {
    val c = LocalPandoraColors.current
    val tone = if (danger) c.danger else c.accent
    val shape = RoundedCornerShape(20.dp)
    Row(Modifier.fillMaxWidth().heightIn(min = 68.dp).clip(shape).background(if (selected) (if (danger) c.dangerSoft else c.accentSoft) else c.surface).border(1.5.dp, if (selected) tone else c.border, shape)
        .selectable(selected, role = Role.RadioButton, onClick = onClick).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        IconWell(icon, 40.dp, 20.dp, if (danger) c.dangerSoft else c.raised, if (danger) c.danger else c.text, iconSize = 20.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(title, style = PandoraType.label.copy(fontSize = 15.sp), color = if (danger) c.danger else c.text)
                if (isDefault) Text("Default", Modifier.border(1.dp, c.border, RoundedCornerShape(8.dp)).padding(horizontal = 6.dp, vertical = 1.dp), style = PandoraType.micro, color = c.secondary)
            }
            Text(subtitle, style = PandoraType.caption, color = c.tertiary)
        }
        Box(Modifier.size(22.dp).border(2.dp, if (selected) tone else c.tertiary, CircleShape), contentAlignment = Alignment.Center) { if (selected) Box(Modifier.size(10.dp).background(tone, CircleShape)) }
    }
}
