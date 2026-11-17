package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** Original floating four-tab dock with its active accent pill and labelled native buttons. */
@Composable internal fun GlassDock(selected: String, onSelect: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Surface(shape = CircleShape, color = c.control.copy(alpha = .94f), border = BorderStroke(1.dp, c.border), shadowElevation = 6.dp) {
        Row(Modifier.height(64.dp).padding(horizontal = 8.dp), horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
            listOf("home" to "Home", "files" to "Files", "clean" to "Clean", "tools" to "Tools").forEach { (key, title) ->
                val active = selected == key
                Row(Modifier.height(48.dp).clip(CircleShape).background(if (active) c.accent else androidx.compose.ui.graphics.Color.Transparent)
                    .clickable(role = Role.Tab) { onSelect(key) }.semantics { this.selected = active; contentDescription = title }.padding(horizontal = if (active) 18.dp else 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                    PandoraIcon(if (key == "files") "folder" else key, color = if (active) c.onAccent else c.secondary)
                    if (active) Text(title, style = PandoraType.body, color = c.onAccent)
                }
            }
        }
    }
}
