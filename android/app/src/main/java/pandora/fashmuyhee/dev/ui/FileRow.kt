package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import java.io.File

/** Shared native list row with long-press selection, previews and a labelled actions button. */
@OptIn(ExperimentalFoundationApi::class)
@Composable internal fun FileRow(item: FileItem, selected: Boolean = false, selecting: Boolean = false, showLocation: Boolean = false, onClick: () -> Unit, onSelect: () -> Unit, onMore: () -> Unit, displayName: AnnotatedString = AnnotatedString(item.name)) {
    val c = LocalPandoraColors.current
    val minimum = if (LocalCompact.current) 52.dp else 68.dp
    Row(Modifier.fillMaxWidth().heightIn(min = minimum).clip(RoundedCornerShape(14.dp)).background(if (selected) c.accentSoft else Color.Transparent)
        .combinedClickable(onClick = if (selecting) onSelect else onClick, onLongClick = onSelect)
        .semantics { if (selecting) this.selected = selected }.padding(start = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        FileThumbnail(item, Modifier.size(44.dp))
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(displayName, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(if (item.directory) (if (item.children >= 0) plural(item.children, "item") else "Folder") else if (showLocation) "${(File(item.path).parent ?: "").removePrefix(AppServices.files.root).trim('/').ifBlank { "Internal" }} · ${formatBytes(item.size)}" else "${formatBytes(item.size)} · ${formatDate(item.modified)}", style = PandoraType.caption, color = c.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        if (selecting) Checkbox(selected, { onSelect() }, Modifier.size(44.dp))
        else IconButton(onMore, Modifier.size(44.dp).semantics { contentDescription = "Actions for ${item.name}" }) { PandoraIcon("more", color = c.secondary) }
    }
}

/** Bounded file preview with the same per-type tints; files without a preview retain their icon. */
@Composable internal fun FileThumbnail(item: FileItem, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    val color = when (item.kind) { "folder" -> c.accent; "image", "sheet" -> if (c.dark) Color(0xFF6FD39B) else Color(0xFF15803D); "video", "pdf" -> if (c.dark) Color(0xFFFF8A9C) else Color(0xFFBE123C); "doc" -> if (c.dark) Color(0xFF8AB8FF) else Color(0xFF2563EB); "audio" -> if (c.dark) Color(0xFFD5A6F0) else Color(0xFF8B3FB8); "apk" -> if (c.dark) Color(0xFFA8E07A) else Color(0xFF4D7C0F); else -> c.secondary }
    val apk by produceState("", item.path, item.modified) { if (item.kind == "apk") value = AppServices.storage.apkIcon(item.path).await() }
    Box(modifier.clip(RoundedCornerShape(12.dp)).background(color.copy(alpha = .10f)), contentAlignment = Alignment.Center) {
        PandoraIcon(if (item.kind == "other") "file" else item.kind, Modifier.size(24.dp), color)
        val video = item.kind == "video" && AppServices.settings.obj("settings.files").optBoolean("videoThumbs", true)
        if (item.kind == "image" || video || apk.isNotBlank()) AsyncImage(if (apk.isNotBlank()) File(apk) else if (item.path.startsWith("content://")) item.path else File(item.path), item.name, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
    }
}
