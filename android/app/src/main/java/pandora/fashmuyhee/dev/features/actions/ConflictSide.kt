package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/**
 * One side of a name-clash comparison: a large preview, its label, size and date.
 *
 * @param label "In Backups" or "Copying".
 * @param kept This version stays with the highlighted choice (accent frame, full opacity).
 */
@Composable internal fun ConflictSide(item: FileItem, label: String, newer: Boolean, kept: Boolean, onClick: () -> Unit, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    val tone = c.kind(item.kind)
    val size = if (item.directory) "" else "${formatBytes(item.size)} · "
    Column(modifier.clickable(role = Role.Button, onClick = onClick)
        .clearAndSetSemantics { contentDescription = "$label, ${if (item.directory) "folder" else formatBytes(item.size)}, ${formatDate(item.modified)}${if (kept) ", stays" else ""}" },
        verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Box(Modifier.border(2.dp, if (kept) c.accent else Color.Transparent, RoundedCornerShape(21.dp)).padding(3.dp)) {
            Box(Modifier.fillMaxWidth().height(130.dp).alpha(if (kept) 1f else .55f).clip(RoundedCornerShape(18.dp)).background(tone.bg), contentAlignment = Alignment.Center) {
                IconWell(if (item.kind == "other") "file" else item.kind, 56.dp, 18.dp, Color.Transparent, tone.fg, iconSize = 28.dp)
                if (item.kind == "image" || item.kind == "video") AsyncImage(File(item.path), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                if (item.kind == "video") PlayBadge(36.dp)
            }
            if (newer) Text("Newer", Modifier.padding(start = 11.dp, top = 11.dp).background(c.accent, RoundedCornerShape(8.dp)).padding(horizontal = 8.dp, vertical = 3.dp),
                style = PandoraType.micro, color = c.onAccent)
        }
        Text(label, style = PandoraType.caption.copy(fontWeight = FontWeight.Medium), color = c.secondary)
        Text(size + formatDate(item.modified), style = PandoraType.code, maxLines = 1)
    }
}
