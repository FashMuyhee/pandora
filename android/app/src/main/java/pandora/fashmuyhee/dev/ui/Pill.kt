package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp

/**
 * Small 22 dp status pill, such as "Soon" on features that are not built yet.
 *
 * @param subtle Raised background with tertiary text, for pills on a surface card.
 */
@Composable internal fun Pill(label: String, subtle: Boolean = false) {
    val c = LocalPandoraColors.current
    Box(Modifier.height(22.dp).background(if (subtle) c.raised else c.control, CircleShape).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
        Text(label, style = PandoraType.micro, color = if (subtle) c.tertiary else c.secondary)
    }
}

