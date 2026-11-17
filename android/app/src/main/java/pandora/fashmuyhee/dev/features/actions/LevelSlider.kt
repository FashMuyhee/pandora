package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Four-stop compression level track (Store, Fast, Normal, Max) with tappable stop labels. */
@Composable internal fun LevelSlider(value: Int, onChange: (Int) -> Unit) {
    val c = LocalPandoraColors.current
    val last = LEVEL_NAMES.lastIndex
    Column(Modifier.semantics(mergeDescendants = true) {
        contentDescription = "Level"; stateDescription = LEVEL_NAMES[value]
        progressBarRangeInfo = ProgressBarRangeInfo(value.toFloat(), 0f..last.toFloat(), steps = last - 1)
        setProgress { target -> onChange(target.toInt().coerceIn(0, last)); true }
    }, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        // Inset by the thumb's radius so the end stops sit under the thumb's centre.
        BoxWithConstraints(Modifier.fillMaxWidth().padding(horizontal = 11.dp).height(28.dp), contentAlignment = Alignment.CenterStart) {
            val step = maxWidth / last
            Box(Modifier.fillMaxWidth().height(4.dp).background(c.accentSoft, RoundedCornerShape(2.dp)))
            Box(Modifier.width(step * value).height(4.dp).background(c.accent, RoundedCornerShape(2.dp)))
            LEVEL_NAMES.indices.forEach { i -> Box(Modifier.offset(x = step * i - 4.dp).size(8.dp).background(if (i <= value) c.accent else c.switchBorder, CircleShape)) }
            Box(Modifier.offset(x = step * value - 11.dp).size(22.dp).shadow(4.dp, CircleShape).background(c.text, CircleShape))
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            LEVEL_NAMES.forEachIndexed { i, name ->
                Box(Modifier.widthIn(min = 44.dp).height(24.dp).clickable { onChange(i) }, contentAlignment = when (i) { 0 -> Alignment.CenterStart; last -> Alignment.CenterEnd; else -> Alignment.Center }) {
                    Text(name, style = PandoraType.caption.copy(fontWeight = if (i == value) FontWeight.Medium else FontWeight.Normal), color = if (i == value) c.text else c.tertiary)
                }
            }
        }
    }
}
