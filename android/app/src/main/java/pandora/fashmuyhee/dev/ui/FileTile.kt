package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.*

/** Grid and gallery tile sharing the list row's selection behavior and native thumbnails. */
@OptIn(ExperimentalFoundationApi::class)
@Composable internal fun FileTile(item: FileItem, selected: Boolean, selecting: Boolean, gallery: Boolean = false, onClick: () -> Unit, onSelect: () -> Unit) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(18.dp)).background(if (selected) c.accentSoft else c.surface)
        .combinedClickable(onClick = if (selecting) onSelect else onClick, onLongClick = onSelect).padding(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Box {
            FileThumbnail(item, Modifier.fillMaxWidth().aspectRatio(if (gallery) 1f else 1.25f))
            if (selecting) Checkbox(selected, { onSelect() }, Modifier.align(Alignment.TopEnd).size(44.dp))
        }
        Text(item.name, style = PandoraType.caption, maxLines = 2, overflow = TextOverflow.Ellipsis)
        Text(if (item.directory) "Folder" else formatBytes(item.size), style = PandoraType.caption, color = c.secondary)
    }
}
