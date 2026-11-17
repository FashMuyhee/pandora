package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.splitBytes
import pandora.fashmuyhee.dev.ui.*

/** Accent opacities for included groups, strongest first. */
private val tints = listOf(1f, .8f, .6f, .4f, .3f, .2f)

/**
 * "Ready to free 2.4 GB" figure with a bar of what is included.
 *
 * @param bar Weight per segment and whether it is the excluded remainder.
 */
@Composable internal fun CleanSummary(bytes: Long, bar: List<Pair<Float, Boolean>>) {
    val c = LocalPandoraColors.current
    val (value, unit) = splitBytes(bytes)
    Column(Modifier.clearAndSetSemantics { contentDescription = "Ready to free $value $unit" }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
        Text("Ready to free", style = PandoraType.subhead, color = c.tertiary)
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(value, Modifier.alignByBaseline(), style = PandoraType.display.copy(lineHeight = 58.sp))
            Text(unit, Modifier.alignByBaseline(), style = PandoraType.title, color = c.secondary)
        }
        Row(Modifier.padding(top = 8.dp).fillMaxWidth().height(6.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            bar.filter { it.first > 0f }.forEachIndexed { i, (weight, rest) ->
                Box(Modifier.weight(weight).fillMaxHeight().background(if (rest) c.border else c.accent.copy(alpha = tints[minOf(i, tints.lastIndex)]), RoundedCornerShape(3.dp)))
            }
        }
    }
}
