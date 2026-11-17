package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.scale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.LocalPandoraColors

/** Six passcode dots that fill with the accent (danger after an error) as digits are entered. */
@Composable internal fun PasscodeDots(filled: Int, length: Int = 6, error: Boolean = false) {
    val c = LocalPandoraColors.current
    val on = if (error) c.danger else c.accent
    Row(Modifier.fillMaxWidth().clearAndSetSemantics { contentDescription = "$filled of $length digits entered" }, horizontalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterHorizontally)) {
        repeat(length) { i ->
            val full = i < filled
            Box(Modifier.size(14.dp).scale(if (full) 1.1f else 1f).border(1.5.dp, if (full) on else c.tertiary, CircleShape).background(if (full) on else androidx.compose.ui.graphics.Color.Transparent, CircleShape))
        }
    }
}
