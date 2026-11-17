package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.formatCount
import pandora.fashmuyhee.dev.ui.*

/** Row of equal tiles with a mono figure over a label ("1,286 entries"). */
@Composable internal fun StatTiles(stats: List<Pair<String, Int>>) {
    val c = LocalPandoraColors.current
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        stats.forEach { (label, value) ->
            Column(Modifier.weight(1f).background(c.surface, RoundedCornerShape(16.dp)).padding(12.dp).clearAndSetSemantics { contentDescription = "${formatCount(value)} $label" }, verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(formatCount(value), style = PandoraType.code.copy(fontSize = 17.sp, lineHeight = 22.sp))
                Text(label, style = PandoraType.caption, color = c.tertiary)
            }
        }
    }
}
