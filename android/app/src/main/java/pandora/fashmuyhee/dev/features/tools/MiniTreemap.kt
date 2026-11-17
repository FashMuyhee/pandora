package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.features.home.Segment

/** One cell tinted with its segment colour, or an empty spacer when there is none. */
@Composable private fun RowScope.Cell(segment: Segment?, radius: Dp, weight: Float) {
    if (segment == null) { Spacer(Modifier.weight(weight)); return }
    val shape = RoundedCornerShape(radius)
    Box(Modifier.weight(weight).fillMaxHeight().background(segment.color.copy(alpha = .22f), shape).border(1.dp, segment.color.copy(alpha = .35f), shape))
}

/**
 * Decorative treemap of the five largest segments in a fixed layout: one big cell, then a 2 by 2.
 *
 * @param segments Storage segments, largest first.
 */
@Composable internal fun MiniTreemap(segments: List<Segment>) {
    val s = segments + List(5) { null }
    Row(Modifier.fillMaxWidth().height(47.dp).clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
        if (s[0] == null) return@Row
        Row(Modifier.weight(5f).fillMaxHeight()) { Cell(s[0], 8.dp, 1f) }
        Column(Modifier.weight(5f).fillMaxHeight(), verticalArrangement = Arrangement.spacedBy(3.dp)) {
            Row(Modifier.weight(26f).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(3.dp)) { Cell(s[1], 8.dp, 3f); Cell(s[2], 8.dp, 2f) }
            Row(Modifier.weight(18f).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(3.dp)) { Cell(s[3], 6.dp, 3f); Cell(s[4], 6.dp, 2f) }
        }
    }
}
