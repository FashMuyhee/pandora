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
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.input.key.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import androidx.compose.material3.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Image zoom that keeps the gesture centroid anchored under the user's fingers.
 * @param onZoom Reports whether zoom should suspend the surrounding image pager.
 * @param onTap Optional chrome toggle, also exposed to keyboard and accessibility services.
 * @param overlay Content drawn in the image's zoom coordinates.
 */
@Composable internal fun ZoomableImage(path: String, description: String, modifier: Modifier = Modifier, onZoom: (Boolean) -> Unit = {}, onTap: (() -> Unit)? = null, overlay: @Composable BoxScope.() -> Unit = {}) {
    var scale by remember(path) { mutableFloatStateOf(1f) }
    var offset by remember(path) { mutableStateOf(Offset.Zero) }
    var bounds by remember { mutableStateOf(IntSize.Zero) }
    var failed by remember(path) { mutableStateOf(false) }
    var loading by remember(path) { mutableStateOf(true) }
    var focused by remember { mutableStateOf(false) }
    val tap by rememberUpdatedState(onTap)
    val zoom by rememberUpdatedState(onZoom)
    val c = LocalPandoraColors.current
    val zoomModifier = Modifier.pointerInput(path) {
        awaitEachGesture {
            awaitFirstDown(requireUnconsumed = false)
            do {
                val event = awaitPointerEvent()
                val pinching = event.changes.count { it.pressed } > 1
                if (pinching || scale > 1f) {
                    val centroid = event.calculateCentroid(useCurrent = false)
                    val next = (scale * event.calculateZoom()).coerceIn(1f, 5f)
                    val center = Offset(bounds.width / 2f, bounds.height / 2f)
                    val candidate = (offset - (centroid - center)) * (next / scale) + (centroid - center) + event.calculatePan()
                    offset = if (next == 1f) Offset.Zero else Offset(candidate.x.coerceIn(-bounds.width * (next - 1) / 2, bounds.width * (next - 1) / 2), candidate.y.coerceIn(-bounds.height * (next - 1) / 2, bounds.height * (next - 1) / 2))
                    scale = next
                    zoom(next > 1f)
                    event.changes.forEach { it.consume() }
                }
            } while (event.changes.any { it.pressed })
        }
    }.pointerInput(path) { detectTapGestures(onTap = { tap?.invoke() }, onDoubleTap = { point ->
        if (scale > 1f) { scale = 1f; offset = Offset.Zero; zoom(false) }
        else { scale = 2.5f; offset = (Offset(bounds.width / 2f, bounds.height / 2f) - point) * 1.5f; zoom(true) }
    }) }
    Box(modifier.clipToBounds().onSizeChanged { bounds = it }.then(zoomModifier)
        .semantics {
            contentDescription = description
            stateDescription = "Zoom ${(scale * 100).toInt()}%"
            if (onTap != null) onClick("Toggle controls") { tap?.invoke(); true }
            customActions = listOf(
                CustomAccessibilityAction("Zoom in") { scale = (scale + 1).coerceAtMost(5f); zoom(scale > 1); true },
                CustomAccessibilityAction("Reset zoom") { scale = 1f; offset = Offset.Zero; zoom(false); true },
            )
        }.onKeyEvent { event -> if (event.type == KeyEventType.KeyUp && event.key in listOf(Key.Enter, Key.Spacebar)) { tap?.invoke(); true } else false }
        .onFocusChanged { focused = it.isFocused }.focusable().then(if (focused) Modifier.border(2.dp, c.accent) else Modifier), contentAlignment = Alignment.Center) {
        Box(Modifier.fillMaxSize().graphicsLayer(scaleX = scale, scaleY = scale, translationX = offset.x, translationY = offset.y)) {
        AsyncImage(if (path.startsWith("content://")) path else java.io.File(path), null, Modifier.fillMaxSize(), contentScale = ContentScale.Fit,
            onSuccess = { loading = false; failed = false }, onError = { loading = false; failed = true })
        overlay()
        }
        if (loading) CircularProgressIndicator()
        if (failed) Text("Couldn't open this image. Try Open with.", style = PandoraType.body, color = LocalPandoraColors.current.text)
    }
}
