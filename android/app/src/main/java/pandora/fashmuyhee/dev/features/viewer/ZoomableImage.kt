package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.*
import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.unit.IntSize
import coil3.compose.AsyncImage

/** Shared image/PDF zoom that keeps the gesture centroid anchored under the user's fingers. */
@Composable internal fun ZoomableImage(path: String, description: String, modifier: Modifier = Modifier, onZoom: (Boolean) -> Unit = {}) {
    var scale by remember(path) { mutableFloatStateOf(1f) }
    var offset by remember(path) { mutableStateOf(Offset.Zero) }
    var bounds by remember { mutableStateOf(IntSize.Zero) }
    val zoomModifier = Modifier.pointerInput(path) {
        awaitEachGesture {
            awaitFirstDown(requireUnconsumed = false)
            do {
                val event = awaitPointerEvent()
                val pinching = event.changes.count { it.pressed } > 1
                if (pinching || scale > 1f) {
                    val centroid = event.calculateCentroid(useCurrent = false)
                    val next = (scale * event.calculateZoom()).coerceIn(1f, 8f)
                    val center = Offset(bounds.width / 2f, bounds.height / 2f)
                    val candidate = (offset - (centroid - center)) * (next / scale) + (centroid - center) + event.calculatePan()
                    offset = if (next == 1f) Offset.Zero else Offset(candidate.x.coerceIn(-bounds.width * (next - 1) / 2, bounds.width * (next - 1) / 2), candidate.y.coerceIn(-bounds.height * (next - 1) / 2, bounds.height * (next - 1) / 2))
                    scale = next
                    onZoom(next > 1f)
                    event.changes.forEach { it.consume() }
                }
            } while (event.changes.any { it.pressed })
        }
    }.pointerInput(path) { detectTapGestures(onDoubleTap = { tap ->
        if (scale > 1f) { scale = 1f; offset = Offset.Zero; onZoom(false) }
        else { scale = 2.5f; offset = (Offset(bounds.width / 2f, bounds.height / 2f) - tap) * 1.5f; onZoom(true) }
    }) }
    Box(modifier.clipToBounds().onSizeChanged { bounds = it }.then(zoomModifier)) {
        AsyncImage(if (path.startsWith("content://")) path else java.io.File(path), description, Modifier.fillMaxSize().graphicsLayer(scaleX = scale, scaleY = scale, translationX = offset.x, translationY = offset.y), contentScale = ContentScale.Fit)
    }
}
