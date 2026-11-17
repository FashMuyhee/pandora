package pandora.fashmuyhee.dev.ui

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.R

/** Three fanned photos with a status badge (folder or check), the onboarding access artwork; decorative. */
@Composable internal fun PhotoStack(badge: String, badgeColor: Color) {
    val reduced = LocalReducedMotion.current
    var fanned by remember { mutableStateOf(reduced) }
    LaunchedEffect(Unit) { fanned = true }
    val spring = if (reduced) snap() else spring<Float>(dampingRatio = .7f, stiffness = 120f)
    val left by animateFloatAsState(if (fanned) -10f else 0f, spring, label = "left photo")
    val right by animateFloatAsState(if (fanned) 9f else 0f, spring, label = "right photo")
    Box(Modifier.padding(top = 8.dp).fillMaxWidth().height(300.dp).clearAndSetSemantics {}, contentAlignment = Alignment.TopCenter) {
        Box(Modifier.width(342.dp).fillMaxHeight()) {
            Photo(R.drawable.onboarding_photo_2, 18.dp, 60.dp, 150.dp, 190.dp, 24.dp, left)
            Photo(R.drawable.onboarding_photo_1, 186.dp, 50.dp, 150.dp, 190.dp, 24.dp, right)
            Photo(R.drawable.onboarding_photo_4, 96.dp, 24.dp, 150.dp, 200.dp, 26.dp, 0f)
            Box(Modifier.offset(118.dp, 200.dp).size(108.dp).shadow(20.dp, RoundedCornerShape(32.dp)).background(badgeColor, RoundedCornerShape(32.dp)), contentAlignment = Alignment.Center) {
                PandoraIcon(badge, Modifier.size(46.dp), Color.White, strokeWidth = 1.6f)
            }
        }
    }
}

@Composable private fun Photo(@DrawableRes photo: Int, x: Dp, y: Dp, width: Dp, height: Dp, radius: Dp, angle: Float) {
    Image(painterResource(photo), null, Modifier.offset(x, y).rotate(angle).size(width, height).shadow(18.dp, RoundedCornerShape(radius)).clip(RoundedCornerShape(radius)), contentScale = ContentScale.Crop)
}
