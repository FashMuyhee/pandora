package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "Deletes in 4 days", with "soon" (3 days or fewer) and "urgent" (tomorrow or tonight) tones. */
private fun countdown(deleted: Long, days: Int): Pair<String, Int> {
    if (days == 0) return "Kept until you delete it" to 0
    val left = days - ((System.currentTimeMillis() - deleted) / 86_400_000).toInt()
    return when { left <= 0 -> "Deletes tonight" to 2; left == 1 -> "Deletes tomorrow" to 2; else -> "Deletes in $left days" to if (left <= 3) 1 else 0 }
}

/** Where an item was deleted from: "Pictures / Screenshots", or "Internal storage" at the top. */
private fun fromFolder(original: String): String {
    val parent = File(original).parent ?: return "Internal storage"
    val volume = AppServices.storage.getVolumes().filter { parent.startsWith(it.path) }.maxByOrNull { it.path.length }?.path ?: ""
    return parent.removePrefix(volume).split('/').filter { it.isNotBlank() }.joinToString(" / ").ifBlank { "Internal storage" }
}

/** Trashed item: thumbnail with a selection badge, name, origin and deletion date, countdown and size. */
@Composable internal fun TrashRow(item: TrashItem, selected: Boolean, retentionDays: Int, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    val (left, tone) = countdown(item.deleted, retentionDays)
    val separator = c.separator
    Row(Modifier.fillMaxWidth().heightIn(min = 76.dp).clip(RoundedCornerShape(16.dp)).background(if (selected) c.accentSoft else androidx.compose.ui.graphics.Color.Transparent)
        .clickable(onClick = onClick).drawBehind { drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .semantics { this.selected = selected; contentDescription = "${item.name}${if (selected) ", selected" else ""}, $left" }.padding(horizontal = 8.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Box(Modifier.size(46.dp)) {
            FileThumbnail(FileItem(item.stored.path, item.name, item.directory, item.size, item.deleted), Modifier.fillMaxSize().alpha(if (selected) .8f else 1f))
            if (selected) IconWell("check", 22.dp, 11.dp, c.accent, c.onAccent, Modifier.offset((-5).dp, (-5).dp).border(2.dp, c.ground, CircleShape), iconSize = 12.dp, strokeWidth = 3.2f)
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(item.name, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("${fromFolder(item.original)} · Deleted ${formatDate(item.deleted)}", style = PandoraType.caption, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(left, style = PandoraType.caption.copy(fontWeight = FontWeight.Medium), color = when (tone) { 2 -> c.danger; 1 -> c.warning; else -> c.secondary })
                Text(" · ", style = PandoraType.caption, color = c.tertiary)
                Text(formatBytes(item.size), style = PandoraType.code, color = c.secondary)
            }
        }
    }
}
