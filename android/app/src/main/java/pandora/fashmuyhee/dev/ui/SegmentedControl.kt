package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/** Raised 44 dp segmented track used for order, file type, motion and density. */
@Composable internal fun SegmentedControl(labels: List<String>, selected: Int, onSelect: (Int) -> Unit, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    Row(modifier.fillMaxWidth().background(c.raised, CircleShape).padding(4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        labels.forEachIndexed { index, label ->
            Box(Modifier.weight(1f).height(36.dp).clip(CircleShape).background(if (selected == index) c.accent else Color.Transparent)
                .selectable(selected == index, role = Role.Tab, onClick = { onSelect(index) }), contentAlignment = Alignment.Center) {
                Text(label, style = PandoraType.label.copy(fontWeight = if (selected == index) FontWeight.SemiBold else FontWeight.Medium), color = if (selected == index) c.onAccent else c.secondary)
            }
        }
    }
}
