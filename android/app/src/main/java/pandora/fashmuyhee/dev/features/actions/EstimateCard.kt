package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/**
 * "Estimated size ~231 MB of 248.6 MB" card on the Compress sheet.
 *
 * @param store Level 0 packs without compressing, so the figure is exact.
 */
@Composable internal fun EstimateCard(estimate: Double, total: Long, store: Boolean) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().border(1.dp, c.border, RoundedCornerShape(16.dp)).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text("Estimated size", style = PandoraType.body.copy(fontSize = 14.sp))
            Text(if (store) "Store only packs, no compression" else "Photos and video barely shrink", style = PandoraType.caption, color = c.tertiary)
        }
        Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text((if (store) "" else "~") + formatBytes(estimate), Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = PandoraType.code.copy(fontSize = 17.sp, lineHeight = 22.sp))
            Text("of ${formatBytes(total)}", style = PandoraType.code, color = c.tertiary)
        }
    }
}
