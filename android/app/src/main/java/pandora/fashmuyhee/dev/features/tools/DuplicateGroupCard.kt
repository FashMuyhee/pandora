package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*

/**
 * A set of identical files: name, copy count and short hash, a "Keep all" toggle, then the copies.
 *
 * @param kept Path being kept, or null when the whole group is left alone.
 */
@Composable internal fun DuplicateGroupCard(digest: String, files: List<FileItem>, kept: String?, onKeep: (String) -> Unit, onToggleKeepAll: () -> Unit) {
    val c = LocalPandoraColors.current
    val all = kept == null
    Column(Modifier.padding(top = 18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("${files.first().name} · ${files.size} copies", style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold), maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(digest.take(8), style = PandoraType.code, color = c.tertiary)
            }
            Box(Modifier.height(30.dp).clip(RoundedCornerShape(15.dp)).background(if (all) c.accentSoft else c.control).toggleable(all, role = Role.Switch) { onToggleKeepAll() }.padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                Text("Keep all", style = PandoraType.caption, color = if (all) c.accent else c.text)
            }
        }
        GroupCard(padded = false) {
            files.forEachIndexed { i, file -> DuplicateCopyRow(file, all || kept == file.path, !all && kept != file.path, i == 0) { onKeep(file.path) } }
        }
    }
}
