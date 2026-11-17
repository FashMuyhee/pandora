package pandora.fashmuyhee.dev.features.actions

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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Horizontal chips of folders recently copied or moved into; nothing when there are none. */
@Composable internal fun RecentDestinations(folders: List<String>, selected: String?, onPick: (String) -> Unit) {
    if (folders.isEmpty()) return
    val c = LocalPandoraColors.current
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Recent", style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold), color = c.secondary)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            folders.forEach { folder ->
                val on = folder == selected
                Row(Modifier.height(44.dp).widthIn(max = 220.dp).clip(CircleShape).background(if (on) c.accentSoft else c.surface).border(1.dp, if (on) c.accent else c.border, CircleShape)
                    .selectable(on, role = Role.Button) { onPick(folder) }.padding(start = 10.dp, end = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    PandoraIcon("folder", Modifier.size(18.dp), c.kind("folder").fg)
                    Column {
                        Text(File(folder).name, style = PandoraType.callout.copy(fontWeight = FontWeight.Medium), maxLines = 1, overflow = TextOverflow.Ellipsis)
                        Text(locationLabel(File(folder).parent ?: folder), style = PandoraType.micro, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    }
                }
            }
        }
    }
}
