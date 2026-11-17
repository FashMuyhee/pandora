package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "Pictures / Screenshots" for a file's folder, or "Internal" at the top of storage. */
internal fun friendlyFolder(path: String): String = (File(path).parent ?: "").removePrefix(AppServices.files.root).trim('/').replace("/", " / ").ifBlank { "Internal" }

/**
 * One copy in a duplicate group: thumbnail, folder, name, size and date; tap to keep this one.
 *
 * @param kept This copy stays while the others go to Trash, or the whole group is kept.
 * @param dropped This copy would go to Trash, so it is faded.
 * @param best The suggested copy, marked BEST.
 */
@Composable internal fun DuplicateCopyRow(file: FileItem, kept: Boolean, dropped: Boolean, best: Boolean, onKeep: () -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().alpha(if (dropped) .5f else 1f).selectable(kept, role = Role.RadioButton, onClick = onKeep).padding(horizontal = 12.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        FileThumbnail(file, Modifier.size(48.dp))
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(friendlyFolder(file.path), Modifier.weight(1f, fill = false), style = PandoraType.callout, maxLines = 1, overflow = TextOverflow.Ellipsis)
                if (best) Pill("BEST", subtle = true)
            }
            Text("${file.name} · ${formatBytes(file.size)} · ${formatDate(file.modified)}", style = PandoraType.caption, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        if (kept) IconWell("check", 24.dp, 12.dp, c.accent, c.onAccent, iconSize = 13.dp, strokeWidth = 3f)
        else Box(Modifier.size(24.dp).border(1.5.dp, c.border, CircleShape))
    }
}
