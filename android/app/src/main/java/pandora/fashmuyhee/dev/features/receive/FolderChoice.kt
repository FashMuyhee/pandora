package pandora.fashmuyhee.dev.features.receive

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.displayPath
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "Save to" card naming the folder, with Change opening the folder picker. */
@Composable internal fun FolderChoice(folder: String, onChange: () -> Unit) {
    val c = LocalPandoraColors.current
    val tone = c.kind("folder")
    val shape = RoundedCornerShape(20.dp)
    Row(Modifier.fillMaxWidth().clip(shape).background(c.surface).border(1.dp, c.border, shape).clickable(role = Role.Button, onClick = onChange)
        .semantics(mergeDescendants = true) { contentDescription = "Save to ${displayPath(folder)}. Change folder" }.padding(14.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        IconWell("folder", 42.dp, 12.dp, tone.bg, tone.fg, iconSize = 20.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(1.dp)) {
            Text("Save to", style = PandoraType.caption, color = c.tertiary)
            Text(File(folder).name, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(displayPath(folder), style = PandoraType.code, color = c.tertiary, maxLines = 1, overflow = TextOverflow.StartEllipsis)
        }
        Text("Change", style = PandoraType.callout, color = c.accent)
        PandoraIcon("chevron", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
    }
}
