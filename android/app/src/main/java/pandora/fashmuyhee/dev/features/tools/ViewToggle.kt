package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Two-icon pill toggle between the grid and list presentations. */
@Composable internal fun ViewToggle(value: String, onChange: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.background(c.control, CircleShape).border(1.dp, c.border, CircleShape).padding(3.dp)) {
        listOf(Triple("grid", "grid", "Grid view"), Triple("list", "list", "List view")).forEach { (option, icon, label) ->
            val on = option == value
            Box(Modifier.size(38.dp, 36.dp).clip(RoundedCornerShape(18.dp)).background(if (on) c.accent else Color.Transparent)
                .selectable(on, role = Role.RadioButton) { onChange(option) }.semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
                PandoraIcon(icon, Modifier.size(17.dp), if (on) c.onAccent else c.secondary, strokeWidth = 2f)
            }
        }
    }
}
