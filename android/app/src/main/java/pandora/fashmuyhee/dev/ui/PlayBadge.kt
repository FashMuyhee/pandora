package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.unit.Dp

/**
 * Round play badge that marks a video thumbnail.
 *
 * @param light White circle with a dark triangle (on tiles); otherwise translucent black with white.
 */
@Composable internal fun PlayBadge(size: Dp, modifier: Modifier = Modifier, light: Boolean = false) {
    val fg = if (light) Color(0xFF0A0A0C) else Color.White
    Box(modifier.size(size).background(if (light) Color(0xE0FFFFFF) else Color(0x73000000), CircleShape), contentAlignment = Alignment.Center) {
        Canvas(Modifier.size(size)) {
            val s = this.size.width
            // Nudged right of centre so the triangle looks optically centred, as in the original.
            val left = s * .5f - s * .17f + s * .04f
            drawPath(Path().apply { moveTo(left, s * .28f); lineTo(left + s * .34f, s * .5f); lineTo(left, s * .72f); close() }, fg)
        }
    }
}
