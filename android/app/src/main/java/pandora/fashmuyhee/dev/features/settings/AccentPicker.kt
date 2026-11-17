package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Row of accent swatches in the current scheme's variant, with a ring and check on the chosen one. */
@Composable internal fun AccentPicker(value: String, onChange: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().semantics { contentDescription = "Accent colour" }, horizontalArrangement = Arrangement.SpaceBetween) {
        accentSwatches.forEach { (name, tones) ->
            val on = name == value
            Box(Modifier.size(44.dp).border(2.dp, if (on) c.text else Color.Transparent, CircleShape).clip(CircleShape)
                .selectable(on, role = Role.RadioButton) { onChange(name) }.semantics { contentDescription = name.replaceFirstChar { it.uppercase() } }, contentAlignment = Alignment.Center) {
                Box(Modifier.size(32.dp).background(if (c.dark) tones.first else tones.second, CircleShape), contentAlignment = Alignment.Center) {
                    if (on) PandoraIcon("check", Modifier.size(14.dp), if (c.dark) Color(0xFF0A0A0C) else Color.White, strokeWidth = 3.2f)
                }
            }
        }
    }
}
