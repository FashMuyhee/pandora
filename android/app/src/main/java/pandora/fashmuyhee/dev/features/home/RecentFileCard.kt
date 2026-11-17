package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** One card of Home's Recent or Favourites rows: picture, video frame or app icon, else a kind icon, then name and age. */
@Composable internal fun RecentFileCard(item: FileItem, modifier: Modifier, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    val tone = c.kind(item.kind)
    val video = item.kind == "video" && AppServices.settings.obj("settings.files").optBoolean("videoThumbs", true)
    var failed by remember(item.path) { mutableStateOf(false) }
    val show = (item.kind == "image" || video) && !failed
    val apk by produceState("", item.path) { if (item.kind == "apk") value = runCatching { AppServices.storage.apkIcon(item.path).await() }.getOrDefault("") }
    val shape = RoundedCornerShape(18.dp)
    Column(modifier.clickable(onClick = onClick).clearAndSetSemantics { contentDescription = item.name; role = Role.Button }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Box(Modifier.padding(bottom = 4.dp).fillMaxWidth().height(110.dp).clip(shape)
            .then(if (show) Modifier.background(tone.bg) else Modifier.background(c.surface).border(1.dp, c.border, shape)), contentAlignment = Alignment.Center) {
            when {
                show -> { AsyncImage(File(item.path), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, onError = { failed = true }); if (video) PlayBadge(36.dp) }
                apk.isNotBlank() -> AsyncImage(File(apk), null, Modifier.size(56.dp).clip(RoundedCornerShape(16.dp)))
                else -> PandoraIcon(if (item.kind == "other") "file" else item.kind, Modifier.size(30.dp), tone.fg, strokeWidth = 1.6f)
            }
        }
        Text(item.name, style = PandoraType.callout, maxLines = 1, overflow = TextOverflow.Ellipsis)
        Text(timeAgo(item.modified), style = PandoraType.micro, color = c.tertiary)
    }
}
