package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.files.FileItem
import java.io.File

/** Bounded thumbnail window around the current image, with a wider outlined selection. */
@Composable internal fun ImageStrip(images: List<FileItem>, index: Int, onPick: (Int) -> Unit) {
    if (images.size < 2) return
    BoxWithConstraints(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
        val count = ((maxWidth.value - 40) / 50).toInt().coerceIn(1, 7).coerceAtMost(images.size)
        val start = (index - count / 2).coerceIn(0, images.size - count)
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            for (i in start until start + count) {
                val active = i == index
                AsyncImage(File(images[i].path), null, Modifier.width(if (active) 60.dp else 44.dp).height(44.dp).clip(RoundedCornerShape(10.dp))
                    .border(if (active) 2.dp else 0.dp, Color.White, RoundedCornerShape(10.dp))
                    .clickable(role = Role.Button) { onPick(i) }.semantics { contentDescription = "Show ${images[i].name}"; selected = active }, contentScale = ContentScale.Crop)
            }
        }
    }
}
