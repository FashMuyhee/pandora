package pandora.fashmuyhee.dev.ui

import androidx.annotation.DrawableRes
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.R

/** One welcome collage column on the 390-wide design canvas: x, top, drift (-1 up, 0 still, 1 down) and tiles. */
private class CollageColumn(val x: Int, val top: Int, val drift: Int, val tiles: List<Pair<Int, Int>>) {
    val loop get() = tiles.sumOf { it.second + 10 }
}

/** The original welcome columns: photo resource and tile height in canvas units. */
private val COLUMNS = listOf(
    CollageColumn(10, -44, 1, listOf(R.drawable.onboarding_photo_1 to 196, R.drawable.onboarding_photo_2 to 150, R.drawable.onboarding_photo_3 to 150)),
    CollageColumn(136, -12, 0, listOf(R.drawable.onboarding_photo_4 to 150, R.drawable.onboarding_photo_5 to 200, R.drawable.onboarding_photo_6 to 140)),
    CollageColumn(262, -62, -1, listOf(R.drawable.onboarding_photo_7 to 172, R.drawable.onboarding_photo_8 to 150, R.drawable.onboarding_photo_9 to 200)),
)

/**
 * Decorative welcome collage: three photo columns, the outer two drifting slowly in opposite
 * directions (still with reduced motion), fading into the page background.
 * @param scale Screen width divided by the 390-wide design canvas.
 */
@Composable internal fun OnboardingCollage(scale: Float) {
    val c = LocalPandoraColors.current
    val reduced = LocalReducedMotion.current
    val drift = rememberInfiniteTransition(label = "collage")
    Box(Modifier.fillMaxWidth().height((450 * scale).dp).clipToBounds().clearAndSetSemantics {}) {
        COLUMNS.forEach { column ->
            val loop = column.loop
            val moving = column.drift != 0 && !reduced
            val offset by drift.animateFloat(0f, if (moving) column.drift * loop.toFloat() else 0f, infiniteRepeatable(tween((loop / 14f * 1000).toInt(), easing = LinearEasing)), label = "column ${column.x}")
            val top = if (column.drift == 0) column.top else column.top - loop
            // Columns are taller than the clipped collage; measure them unbounded so no tile is squashed.
            Column(Modifier.wrapContentHeight(Alignment.Top, unbounded = true).offset(x = (column.x * scale).dp, y = (top * scale).dp).width((118 * scale).dp).graphicsLayer { translationY = offset * scale * density }, verticalArrangement = Arrangement.spacedBy((10 * scale).dp)) {
                repeat(if (column.drift == 0) 1 else 3) { column.tiles.forEach { (photo, height) -> Tile(photo, (height * scale).dp) } }
            }
        }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height((250 * scale).dp).background(Brush.verticalGradient(0f to c.ground.copy(alpha = 0f), .55f to c.ground.copy(alpha = .85f), 1f to c.ground)))
    }
}

@Composable private fun Tile(@DrawableRes photo: Int, height: androidx.compose.ui.unit.Dp) {
    Image(painterResource(photo), null, Modifier.fillMaxWidth().height(height).clip(RoundedCornerShape(22.dp)), contentScale = ContentScale.Crop)
}
