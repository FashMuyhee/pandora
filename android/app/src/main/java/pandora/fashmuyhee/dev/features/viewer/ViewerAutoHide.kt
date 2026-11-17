package pandora.fashmuyhee.dev.features.viewer

import android.content.Context
import android.view.accessibility.AccessibilityManager
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.delay

/** How long viewer chrome (PDF thumbnails, image and video controls) stays up without a touch. */
internal const val ViewerChromeTimeout = 10_000L

/**
 * Whether chrome may hide on a timer. Screen-reader users explore by touch and need unlimited
 * time to reach controls, so auto-hide is off while touch exploration is enabled.
 */
internal fun Context.chromeMayAutoHide(): Boolean = getSystemService(AccessibilityManager::class.java)?.isTouchExplorationEnabled != true

/** Restarts a viewer's chrome timer; returned by [rememberChromeAutoHide]. */
@Stable internal class ChromeTimer { internal var touches by mutableIntStateOf(0); /** Restarts the countdown. */ fun poke() { touches++ } }

/**
 * Hides visible chrome after [ViewerChromeTimeout] with no interaction.
 * @param paused Keeps the chrome up, for example while searching.
 * @return A timer to [ChromeTimer.poke] whenever the person interacts with the chrome.
 */
@Composable internal fun rememberChromeAutoHide(visible: Boolean, paused: Boolean = false, onHide: () -> Unit): ChromeTimer {
    val timer = remember { ChromeTimer() }
    val hide by rememberUpdatedState(onHide)
    val allowed = LocalContext.current.chromeMayAutoHide()
    LaunchedEffect(visible, paused, allowed, timer.touches) { if (visible && !paused && allowed) { delay(ViewerChromeTimeout); hide() } }
    return timer
}

/** Observes touches inside chrome without consuming them, so tapping its buttons restarts the hide timer. */
internal fun Modifier.keepsChrome(onTouch: () -> Unit): Modifier = pointerInput(Unit) {
    awaitEachGesture { awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial); onTouch() }
}
