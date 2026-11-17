package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*

/** Small pill naming a file with its kind icon (the newest document on the Documents tile). */
@Composable internal fun LatestFileChip(file: FileItem, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    val tone = c.kind(file.kind)
    Row(modifier.height(26.dp).background(c.raised, CircleShape).padding(start = 4.dp, end = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        IconWell(if (file.kind == "other") "file" else file.kind, 18.dp, 9.dp, tone.bg, tone.fg, iconSize = 11.dp)
        Text(file.name, style = PandoraType.micro, color = c.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}
