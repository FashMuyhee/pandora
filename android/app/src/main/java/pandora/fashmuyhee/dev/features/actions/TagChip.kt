package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.semantics.*
import androidx.compose.ui.state.ToggleableState
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/**
 * A tag in the Tags sheet: filled with a check when on every item, dashed with a "1/3" badge when on some.
 *
 * @param count Items carrying the tag. @param total Items being tagged.
 */
@Composable internal fun TagChip(name: String, color: Color, count: Int, total: Int, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    val all = count == total; val some = count in 1 until total
    val border = if (all) color else c.border
    Row(Modifier.height(38.dp).clip(CircleShape).background(if (all) color.copy(alpha = .16f) else Color.Transparent)
        .drawBehind { drawRoundRect(border, cornerRadius = CornerRadius(size.height / 2), style = Stroke(1.dp.toPx(), pathEffect = if (some) PathEffect.dashPathEffect(floatArrayOf(5.dp.toPx(), 3.dp.toPx())) else null)) }
        .clickable(onClick = onClick).semantics { contentDescription = name + if (some) ", on $count of $total" else ""; role = Role.Checkbox; toggleableState = if (all) ToggleableState.On else if (some) ToggleableState.Indeterminate else ToggleableState.Off }
        .padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        StatusDot(color, 10.dp)
        Text(name, style = PandoraType.body.copy(fontSize = 14.sp))
        // The trailing slot keeps its width in every state, so toggling never moves chips under the finger.
        Box(Modifier.widthIn(min = if (total > 1) 34.dp else 14.dp), contentAlignment = Alignment.Center) {
            if (all) PandoraIcon("check", Modifier.size(14.dp), c.text, strokeWidth = 2.6f)
            if (some) Text("$count/$total", Modifier.background(c.raised, RoundedCornerShape(8.dp)).padding(horizontal = 6.dp, vertical = 1.dp), style = PandoraType.code.copy(fontSize = 11.sp), color = c.secondary)
        }
    }
}
