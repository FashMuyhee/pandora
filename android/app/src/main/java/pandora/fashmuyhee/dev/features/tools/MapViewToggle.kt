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

/** Treemap / sunburst switch for the analyzer's map. */
@Composable internal fun MapViewToggle(view: String, onView: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.background(c.control, RoundedCornerShape(18.dp)).padding(3.dp)) {
        listOf(Triple("treemap", "analyzer", "Treemap"), Triple("sunburst", "sunburst", "Sunburst")).forEach { (value, icon, label) ->
            val on = view == value
            Box(Modifier.size(34.dp, 30.dp).clip(RoundedCornerShape(15.dp)).background(if (on) c.accent else Color.Transparent)
                .selectable(on, role = Role.RadioButton) { onView(value) }.semantics { contentDescription = label }, contentAlignment = Alignment.Center) {
                PandoraIcon(icon, Modifier.size(16.dp), if (on) c.onAccent else c.secondary, strokeWidth = 2f)
            }
        }
    }
}
