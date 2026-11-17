package pandora.fashmuyhee.dev.features.receive

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** One shared file: image thumbnail or kind icon, name and size. */
@Composable internal fun IncomingRow(item: FileItem) {
    val c = LocalPandoraColors.current
    val kind = kindOf(item.name)
    val tone = c.kind(kind)
    Row(Modifier.fillMaxWidth().height(62.dp).clearAndSetSemantics { contentDescription = "${item.name}, ${formatBytes(item.size)}" }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        if (kind == "image") AsyncImage(File(item.path), null, Modifier.size(42.dp).clip(RoundedCornerShape(12.dp)), contentScale = ContentScale.Crop)
        else IconWell(if (kind == "other") "file" else kind, 42.dp, 12.dp, tone.bg, tone.fg, iconSize = 20.dp)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Text(item.name, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(formatBytes(item.size), style = PandoraType.code, color = c.tertiary)
        }
    }
}
