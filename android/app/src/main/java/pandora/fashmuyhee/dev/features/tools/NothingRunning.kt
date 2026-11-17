package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Dashed card shown in place of the running job while the queue is idle. */
@Composable internal fun NothingRunning() {
    val c = LocalPandoraColors.current
    val border = c.border
    Row(Modifier.fillMaxWidth().drawBehind {
        drawRoundRect(border, cornerRadius = CornerRadius(24.dp.toPx()), style = Stroke(1.dp.toPx(), pathEffect = PathEffect.dashPathEffect(floatArrayOf(6.dp.toPx(), 4.dp.toPx()))))
    }.padding(vertical = 22.dp, horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        IconWell("check", 42.dp, 21.dp, c.successSoft, c.success, strokeWidth = 2f)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text("Nothing running", style = PandoraType.headline)
            Text("New copies and moves show up here", style = PandoraType.caption, color = c.tertiary)
        }
    }
}
