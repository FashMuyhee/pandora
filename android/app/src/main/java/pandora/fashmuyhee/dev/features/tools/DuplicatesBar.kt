package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Floating bar: "113 copies selected · To Trash for 30 days" with a "Free 1.8 GB" button.
 *
 * @param retentionDays Trash period shown in the note; 0 means kept until emptied.
 */
@Composable internal fun DuplicatesBar(count: Int, bytes: Long, retentionDays: Int, onTrash: () -> Unit, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    Surface(modifier.fillMaxWidth().height(72.dp), CircleShape, color = c.sheet, border = BorderStroke(1.dp, c.sheetBorder), shadowElevation = if (c.amoled) 0.dp else 10.dp) {
        Row(Modifier.padding(start = 20.dp, end = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("${formatCount(count)} ${if (count == 1) "copy" else "copies"} selected", style = PandoraType.label.copy(fontSize = 15.sp))
                Text(if (retentionDays == 0) "To Trash until you empty it" else "To Trash for $retentionDays days", style = PandoraType.caption, color = c.secondary, maxLines = 1)
            }
            Row(Modifier.height(52.dp).alpha(if (count == 0) .4f else 1f).clip(CircleShape).background(c.accent).clickable(enabled = count > 0, role = Role.Button, onClick = onTrash)
                .clearAndSetSemantics { contentDescription = "Move $count copies to Trash, freeing ${formatBytes(bytes)}"; role = Role.Button }.padding(horizontal = 18.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PandoraIcon("trash", Modifier.size(16.dp), c.onAccent, strokeWidth = 2f); Text("Free ${formatBytes(bytes)}", style = PandoraType.label, color = c.onAccent)
            }
        }
    }
}
