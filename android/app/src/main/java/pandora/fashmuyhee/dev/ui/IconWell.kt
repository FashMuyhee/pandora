package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.*

/**
 * Icon centred in a tinted rounded square: the leading visual of rows, cards and empty states.
 *
 * @param size Edge of the square.
 * @param iconSize Icon edge; roughly half the square when omitted.
 */
@Composable internal fun IconWell(icon: String, size: Dp, radius: Dp, background: Color, color: Color, modifier: Modifier = Modifier, iconSize: Dp = size * 0.48f, strokeWidth: Float = 1.8f) {
    Box(modifier.size(size).background(background, RoundedCornerShape(radius)), contentAlignment = Alignment.Center) {
        PandoraIcon(icon, Modifier.size(iconSize), color, strokeWidth)
    }
}
