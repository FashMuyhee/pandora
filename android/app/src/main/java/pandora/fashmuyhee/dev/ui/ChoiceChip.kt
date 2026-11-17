package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/** Original 34 dp filter pill, without Material's leading checkmark or extra height. */
@Composable internal fun ChoiceChip(label: String, selected: Boolean, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    Box(Modifier.height(34.dp).clip(CircleShape).background(if (selected) c.accent else androidx.compose.ui.graphics.Color.Transparent)
        .border(1.dp, if (selected) c.accent else c.border, CircleShape).selectable(selected, role = Role.Tab, onClick = onClick)
        .padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
        Text(label, maxLines = 1, style = PandoraType.callout.copy(fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Medium), color = if (selected) c.onAccent else c.secondary)
    }
}
