package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Where a pin lives: its parent folder's name, or the volume ("Internal") at the top of one. */
private fun pinLocation(path: String): String {
    val parent = File(path).parent ?: return ""
    val volume = AppServices.storage.getVolumes().firstOrNull { it.path == parent } ?: return File(parent).name
    return if (volume.isPrimary) "Internal" else volume.label
}

/** "Pinned" list on Home: folders and files pinned from the Actions sheet. */
@Composable internal fun PinnedFolders(pins: List<FileItem>, onOpen: (FileItem) -> Unit) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Column {
        Text("Pinned", Modifier.padding(bottom = 6.dp).semantics { heading() }, style = PandoraType.title)
        if (pins.isEmpty()) Text("Long-press a file or folder, open More and tap Pin to keep it here.", Modifier.padding(vertical = 12.dp), style = PandoraType.caption, color = c.tertiary)
        pins.forEach { pin ->
            val where = pinLocation(pin.path)
            Row(Modifier.fillMaxWidth().height(60.dp).clickable { onOpen(pin) }.clearAndSetSemantics { contentDescription = "${pin.name}, in $where"; role = Role.Button }
                .drawBehind { drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) },
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                PandoraIcon(if (pin.kind == "other") "file" else pin.kind, Modifier.size(22.dp), if (pin.directory) c.folder else c.kind(pin.kind).fg)
                Text(pin.name, Modifier.weight(1f), style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(where, Modifier.widthIn(max = 140.dp), style = PandoraType.caption, color = c.tertiary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
        }
    }
}
