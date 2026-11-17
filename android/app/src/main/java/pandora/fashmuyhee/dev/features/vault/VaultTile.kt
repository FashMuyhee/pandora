package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import coil3.request.CachePolicy
import coil3.request.ImageRequest
import pandora.fashmuyhee.dev.files.kindOf
import pandora.fashmuyhee.dev.services.VaultItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Square Vault tile backed only by a private thumbnail, with a filename for non-media items. */
@OptIn(ExperimentalFoundationApi::class)
@Composable internal fun VaultTile(item: VaultItem, selected: Boolean, selecting: Boolean, onOpen: () -> Unit, onSelect: () -> Unit) {
    val colors = LocalPandoraColors.current
    val kind = kindOf(item.name)
    Box(Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(4.dp))
        .background(if (selected) colors.accentSoft else colors.surface)
        .combinedClickable(role = Role.Button, onClick = if (selecting) onSelect else onOpen,
            onLongClickLabel = "Select file", onLongClick = onSelect)
        .semantics { contentDescription = item.name; this.selected = selected }) {
        Box(Modifier.fillMaxSize().padding(if (selected) 8.dp else 0.dp).clip(RoundedCornerShape(if (selected) 14.dp else 4.dp)),
            contentAlignment = Alignment.Center) {
            if (item.thumbPath.isNotBlank()) {
                val context = LocalContext.current
                val thumbnail = androidx.compose.runtime.remember(context, item.thumbPath) {
                    ImageRequest.Builder(context).data(File(item.thumbPath))
                        .memoryCachePolicy(CachePolicy.DISABLED).diskCachePolicy(CachePolicy.DISABLED).build()
                }
                AsyncImage(thumbnail, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            } else {
                Column(Modifier.padding(6.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    PandoraIcon(if (kind == "other") "file" else kind, Modifier.size(24.dp), colors.secondary)
                    Text(item.name, style = PandoraType.caption, color = colors.secondary, textAlign = TextAlign.Center,
                        maxLines = 2, overflow = TextOverflow.Ellipsis, modifier = Modifier.clearAndSetSemantics {})
                }
            }
            if (kind == "video" && item.thumbPath.isNotBlank()) {
                IconWell("play", size = 28.dp, radius = 14.dp, background = colors.ground, color = colors.text)
            }
        }
        if (selecting) {
            Checkbox(selected, null, Modifier.align(Alignment.TopEnd).padding(8.dp).clearAndSetSemantics {})
        }
    }
}
