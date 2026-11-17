package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.animation.*
import androidx.compose.animation.core.tween
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import pandora.fashmuyhee.dev.ui.LocalReducedMotion

/**
 * Fades and slides viewer chrome toward its edge as it hides; appears and disappears instantly with reduced motion.
 * @param fromTop Slides up out of view for top bars; bottom bars slide down.
 */
@Composable internal fun AutoHideChrome(visible: Boolean, modifier: Modifier = Modifier, fromTop: Boolean = false, content: @Composable AnimatedVisibilityScope.() -> Unit) {
    val reduced = LocalReducedMotion.current
    val edge: (Int) -> Int = { height -> if (fromTop) -height else height }
    AnimatedVisibility(
        visible, modifier,
        enter = if (reduced) EnterTransition.None else fadeIn(tween(180)) + slideInVertically(tween(220), edge),
        exit = if (reduced) ExitTransition.None else fadeOut(tween(200)) + slideOutVertically(tween(240), edge),
        content = content,
    )
}
