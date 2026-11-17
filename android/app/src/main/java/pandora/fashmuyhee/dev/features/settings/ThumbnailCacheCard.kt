package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.CacheUsage
import pandora.fashmuyhee.dev.ui.*

/** The meter fills against the original "/ 1 GB" cap. */
private const val CAP = 1_000_000_000.0

/**
 * Thumbnail cache size against 1 GB with a Clear cache button.
 *
 * @param cache Current usage, or null while measuring.
 * @param freed Bytes freed by the last Clear, or null before one.
 */
@Composable internal fun ThumbnailCacheCard(cache: CacheUsage?, freed: Double?, onClear: () -> Unit) {
    val c = LocalPandoraColors.current
    val bytes = cache?.bytes ?: 0.0
    val empty = cache != null && bytes == 0.0
    val separator = c.separator
    val note = if (freed != null) "Freed ${formatBytes(freed)}. Thumbnails rebuild as you browse." else if (cache != null) "${formatCount(cache.files)} thumbnails. They rebuild as you browse." else "Measuring…"
    Column(Modifier.fillMaxWidth().drawBehind { drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            Text("Thumbnail cache", Modifier.weight(1f), style = PandoraType.body)
            Text("${formatBytes(bytes)} / 1 GB", style = PandoraType.code, color = c.secondary)
        }
        Box(Modifier.fillMaxWidth().height(6.dp).background(c.raised, CircleShape)) {
            Box(Modifier.fillMaxWidth((bytes / CAP).coerceIn(0.0, 1.0).toFloat()).fillMaxHeight().background(c.accent, CircleShape))
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(note, Modifier.weight(1f), style = PandoraType.caption.copy(lineHeight = 17.sp), color = c.tertiary)
            Box(Modifier.height(36.dp).alpha(if (empty) .5f else 1f).clip(CircleShape).background(c.control)
                .clickable(enabled = !empty && cache != null, role = Role.Button, onClick = onClear).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) {
                Text(if (empty) "Cleared" else "Clear cache", style = PandoraType.callout, color = if (empty) c.tertiary else c.text)
            }
        }
    }
}
