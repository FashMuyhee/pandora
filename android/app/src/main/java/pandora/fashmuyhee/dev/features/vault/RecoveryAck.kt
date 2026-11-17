package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** "I wrote it down on paper" checkbox that gates finishing vault setup. */
@Composable internal fun RecoveryAck(checked: Boolean, onToggle: (Boolean) -> Unit) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(18.dp)
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).clip(shape).background(if (checked) c.accentSoft else c.surface).border(1.dp, if (checked) c.accent else c.border, shape)
        .toggleable(checked, role = Role.Checkbox, onValueChange = onToggle).padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(22.dp).border(2.dp, if (checked) c.accent else c.tertiary, RoundedCornerShape(7.dp)).background(if (checked) c.accent else Color.Transparent, RoundedCornerShape(7.dp)), contentAlignment = Alignment.Center) {
            if (checked) PandoraIcon("check", Modifier.size(14.dp), c.onAccent, strokeWidth = 3f)
        }
        Text("I wrote it down on paper", style = PandoraType.body)
    }
}
