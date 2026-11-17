package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.*
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.IntSize
import kotlin.math.abs

/**
 * Zooms the entire PDF list toward the fingers; vertical drags continue to scroll while zoomed.
 * @param onZoom Reports the settled scale so visible pages can redraw at a bounded higher resolution.
 * @param onTap Single tap on a page, used to show or hide the thumbnail strip.
 */
@Composable internal fun PdfZoom(modifier: Modifier = Modifier, onZoom: (Float) -> Unit, onTap: () -> Unit = {}, content: @Composable () -> Unit) {
    var scale by remember { mutableFloatStateOf(1f) }
    var offset by remember { mutableStateOf(Offset.Zero) }
    var bounds by remember { mutableStateOf(IntSize.Zero) }
    val settled by rememberUpdatedState(onZoom)
    val tapped by rememberUpdatedState(onTap)
    fun clamp(point: Offset, zoom: Float): Offset = Offset(point.x.coerceIn(-bounds.width * (zoom - 1) / 2, bounds.width * (zoom - 1) / 2), point.y.coerceIn(-bounds.height * (zoom - 1) / 2, bounds.height * (zoom - 1) / 2))
    val gestures = Modifier.pointerInput(Unit) {
        awaitEachGesture {
            awaitFirstDown(requireUnconsumed = false)
            var total = Offset.Zero
            var horizontal: Boolean? = null
            do {
                val event = awaitPointerEvent()
                val pinching = event.changes.count { it.pressed } > 1
                val pan = event.calculatePan()
                if (pinching) {
                    val centroid = event.calculateCentroid(useCurrent = false)
                    val center = Offset(bounds.width / 2f, bounds.height / 2f)
                    val next = (scale * event.calculateZoom()).coerceIn(1f, 5f)
                    offset = clamp((offset - (centroid - center)) * (next / scale) + (centroid - center) + pan, next)
                    scale = next
                    event.changes.forEach { it.consume() }
                } else if (scale > 1f) {
                    total += pan
                    if (horizontal == null && total.getDistance() > viewConfiguration.touchSlop) horizontal = abs(total.x) > abs(total.y)
                    if (horizontal == true) { offset = clamp(offset + Offset(pan.x, 0f), scale); event.changes.forEach { it.consume() } }
                }
            } while (event.changes.any { it.pressed })
            settled(scale)
        }
    }.pointerInput(Unit) {
        detectTapGestures(onTap = { tapped() }, onDoubleTap = { tap ->
            val next = if (scale > 1f) 1f else 2.5f
            offset = if (next == 1f) Offset.Zero else clamp((Offset(bounds.width / 2f, bounds.height / 2f) - tap) * (next - 1), next)
            scale = next; settled(next)
        })
    }
    Box(modifier.clipToBounds().onSizeChanged { bounds = it }.then(gestures).semantics {
        contentDescription = "PDF pages"
        stateDescription = "Zoom ${(scale * 100).toInt()}%"
        customActions = listOf(
            CustomAccessibilityAction("Zoom in") { scale = (scale + 1).coerceAtMost(5f); settled(scale); true },
            CustomAccessibilityAction("Reset zoom") { scale = 1f; offset = Offset.Zero; settled(1f); true },
            CustomAccessibilityAction("Show or hide page thumbnails") { tapped(); true },
        )
    }.focusable()) {
        Box(Modifier.fillMaxSize().graphicsLayer(scaleX = scale, scaleY = scale, translationX = offset.x, translationY = offset.y)) { content() }
    }
}
