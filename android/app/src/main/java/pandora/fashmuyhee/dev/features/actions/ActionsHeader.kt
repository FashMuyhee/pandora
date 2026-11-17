package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** "329 KB · PNG · 23 Oct" for one item; size and "2 folders, 3 files" for several. */
internal fun selectionMeta(items: List<FileItem>): String {
    if (items.size != 1) {
        val folders = items.count { it.directory }; val files = items.size - folders
        val parts = listOf(if (folders > 0) plural(folders, "folder") else "", if (files > 0) plural(files, "file") else "").filter { it.isNotEmpty() }.joinToString(", ")
        val bytes = items.sumOf { it.size }
        return if (bytes > 0) "${formatBytes(bytes)} · $parts" else parts
    }
    val item = items[0]
    val date = if (item.modified > 0) " · ${formatDate(item.modified)}" else ""
    if (item.directory) return "${if (item.children >= 0) plural(item.children, "item") else "Folder"}$date"
    val ext = item.name.substringAfterLast('.', "").uppercase()
    return "${formatBytes(item.size)}${if (ext.isNotEmpty()) " · $ext" else ""}$date"
}

/** Top of the Actions sheet: thumbnail, name (or "3 items") and a mono meta line. */
@Composable internal fun ActionsHeader(items: List<FileItem>) {
    val c = LocalPandoraColors.current
    val single = items.singleOrNull()
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        if (single != null) FileThumbnail(single, Modifier.size(56.dp)) else IconWell("copy", 56.dp, 16.dp, c.accentSoft, c.accent, iconSize = 24.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(single?.name ?: plural(items.size, "item"), style = PandoraType.headline.copy(fontSize = 17.sp, letterSpacing = (-.2).sp), maxLines = 2, overflow = TextOverflow.Ellipsis)
            Text(selectionMeta(items), style = PandoraType.code, color = c.secondary, maxLines = 1)
        }
    }
}
