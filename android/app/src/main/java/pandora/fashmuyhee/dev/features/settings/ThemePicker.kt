package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Theme choices with the note shown under the picker. */
private val themeNotes = listOf(
    "system" to "Follows Android. Light by day, dark at night.", "light" to "Light grounds, black primary buttons.",
    "dark" to "Near-black grounds with soft grey cards.", "amoled" to "True black. Saves battery on OLED screens. No shadows.",
)

/** Four theme preview cards with a check on the selected one, and its note underneath. */
@Composable internal fun ThemePicker(value: String, onChange: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().semantics { contentDescription = "Theme" }, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        themeNotes.forEach { (option, _) ->
            val on = option == value
            Column(Modifier.weight(1f).selectable(on, role = Role.RadioButton) { onChange(option) }, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.fillMaxWidth().height(118.dp)) {
                    ThemePreview(option, Modifier.border(2.dp, if (on) c.accent else androidx.compose.ui.graphics.Color.Transparent, RoundedCornerShape(16.dp)).padding(3.dp))
                    if (on) IconWell("check", 22.dp, 11.dp, c.accent, c.onAccent, Modifier.align(Alignment.TopEnd).offset(7.dp, (-7).dp).border(2.dp, c.ground, CircleShape), iconSize = 12.dp, strokeWidth = 3.4f)
                }
                Text(themeNames.getValue(option), style = PandoraType.callout.copy(fontWeight = if (on) FontWeight.SemiBold else FontWeight.Medium), color = if (on) c.text else c.secondary)
            }
        }
    }
    Text(themeNotes.first { it.first == value }.second, Modifier.padding(start = 4.dp, end = 4.dp, top = 12.dp), style = PandoraType.caption, color = c.tertiary)
}
