package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Read-only mono metadata chips; wrapping keeps long format labels inside the viewport. */
@Composable internal fun ViewerChips(chips: List<String>, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    FlowRow(modifier, horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
        chips.forEach { chip -> Surface(shape = CircleShape, color = c.surface, border = BorderStroke(1.dp, c.border)) {
            Text(chip, Modifier.padding(horizontal = 10.dp, vertical = 6.dp), style = PandoraType.code, color = c.secondary)
        } }
    }
}
