package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.services.AudioFileInfo
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Upcoming track with real art, tags and duration; activating it starts that queue entry. */
@Composable internal fun AudioUpNextRow(path: String, info: AudioFileInfo?, onPlay: () -> Unit) {
    val c = LocalPandoraColors.current
    val title = info?.title?.ifBlank { File(path).nameWithoutExtension } ?: File(path).nameWithoutExtension
    Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).clickable(role = Role.Button, onClick = onPlay).semantics { contentDescription = "Play $title" }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(44.dp).clip(RoundedCornerShape(12.dp)).background(c.kind("audio").bg), contentAlignment = Alignment.Center) {
            if (!info?.artPath.isNullOrBlank()) AsyncImage(File(info!!.artPath), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) else PandoraIcon("audio", color = c.kind("audio").fg)
        }
        Column(Modifier.weight(1f)) {
            Text(title, style = PandoraType.body, maxLines = 1)
            Text(info?.artist?.ifBlank { "Unknown artist" } ?: "Unknown artist", style = PandoraType.caption, color = c.secondary, maxLines = 1)
        }
        if (info != null) Text(mediaTime(info.durationMs.toLong()), style = PandoraType.code, color = c.secondary)
    }
}
