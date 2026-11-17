package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Scrim over tile previews: darker at the top for the icon and at the bottom for the labels. */
private val scrim = Brush.verticalGradient(0f to Color(0x47000000), .4f to Color.Transparent, 1f to Color(0x9E000000))

/**
 * Home category tile. Photos and Videos show their newest file as a full-bleed picture; Documents
 * names its newest file. Falls back to the plain tile without a preview.
 *
 * @param sub "1,204 · 3.2 GB", or "—" before the first scan.
 * @param preview Newest image or video to draw behind the labels.
 * @param latest Newest file to name in a chip (Documents).
 */
@Composable internal fun CategoryTile(title: String, sub: String, icon: String, color: Color, modifier: Modifier, tall: Boolean = false, preview: FileItem? = null, latest: FileItem? = null, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    val video = preview?.kind == "video" && AppServices.settings.obj("settings.files").optBoolean("videoThumbs", true)
    var failed by remember(preview?.path) { mutableStateOf(false) }
    val shown = preview != null && (preview.kind == "image" || video) && !failed
    val shape = RoundedCornerShape(24.dp)
    Box(modifier.clip(shape).background(c.surface).border(1.dp, c.border, shape).clickable(onClick = onClick)
        .clearAndSetSemantics { contentDescription = "$title, $sub"; role = Role.Button }) {
        if (shown) {
            AsyncImage(File(preview!!.path), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop, onError = { failed = true })
            Box(Modifier.fillMaxSize().background(scrim))
        }
        Column(Modifier.fillMaxSize().padding(14.dp), verticalArrangement = Arrangement.SpaceBetween) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                if (shown) IconWell(icon, if (tall) 40.dp else 34.dp, 20.dp, Color(0x52000000), Color.White, iconSize = if (tall) 20.dp else 17.dp)
                else PandoraIcon(icon, Modifier.size(if (tall) 28.dp else 24.dp), color)
                if (shown && video) PlayBadge(26.dp, light = true)
                if (!shown && latest != null) LatestFileChip(latest, Modifier.padding(start = 10.dp).weight(1f, fill = false))
            }
            Column {
                Text(title, style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold, fontSize = if (tall) 16.sp else 15.sp), color = if (shown) Color.White else c.text)
                Text(sub, style = PandoraType.caption, color = if (shown) Color(0xD1FFFFFF) else c.secondary)
            }
        }
    }
}
