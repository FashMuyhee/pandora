package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** Every slice keeps a sliver of width so tiny categories stay visible. */
private const val MIN_SHARE = 0.006f

/**
 * Thin segmented bar of used space per category plus free space.
 *
 * @param onClick Where tapping the bar leads (Tools from Home); null leaves it static.
 */
@Composable internal fun StorageBar(segments: List<Segment>, free: Double, total: Double, onClick: (() -> Unit)? = null) {
    val c = LocalPandoraColors.current
    fun share(bytes: Double) = (if (total > 0) (bytes / total).toFloat() else 0f).coerceAtLeast(MIN_SHARE)
    val label = "Storage breakdown: ${segments.joinToString { "${it.label} ${formatBytes(it.bytes)}" }}, ${formatBytes(free)} free"
    Row(Modifier.fillMaxWidth().height(6.dp).then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)
            .clearAndSetSemantics { contentDescription = label; if (onClick != null) role = Role.Button }, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
        segments.forEach { Box(Modifier.weight(share(it.bytes)).fillMaxHeight().background(it.color, RoundedCornerShape(3.dp))) }
        Box(Modifier.weight(share(free)).fillMaxHeight().background(c.free, RoundedCornerShape(3.dp)))
    }
}
