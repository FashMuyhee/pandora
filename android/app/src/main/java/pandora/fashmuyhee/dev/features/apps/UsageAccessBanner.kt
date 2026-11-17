package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Asks for Usage access, which Android requires for data and cache sizes and "last used". */
@Composable internal fun UsageAccessBanner(onOpen: () -> Unit) {
    val c = LocalPandoraColors.current
    GroupCard(padded = false) { Column(Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            IconWell("chip", 36.dp, 11.dp, c.accentSoft, c.accent, iconSize = 18.dp)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("See full app sizes", style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold))
                Text("Turn on Usage access for Pandora to show data, cache and when each app was last used. Until then, sizes are the app files only.", style = PandoraType.caption, color = c.tertiary)
            }
        }
        PandoraButton(onOpen, Modifier.fillMaxWidth().height(44.dp)) { Text("Open Usage access") }
    } }
}
