package pandora.fashmuyhee.dev.features.wifi

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.services.WifiClient
import pandora.fashmuyhee.dev.ui.*

/** The browser that used the transfer most recently: its name, address and how long it has been connected. */
@Composable internal fun WifiClientCard(client: WifiClient) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(20.dp)
    Row(Modifier.fillMaxWidth().background(c.surface, shape).border(1.dp, c.border, shape).padding(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        IconWell("wifi", 40.dp, 12.dp, c.successSoft, c.success)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(browserName(client.agent), style = PandoraType.body)
            Text("${client.ip} · ${connectedFor(client.sinceMs)}", style = PandoraType.code, color = c.tertiary)
        }
    }
}
