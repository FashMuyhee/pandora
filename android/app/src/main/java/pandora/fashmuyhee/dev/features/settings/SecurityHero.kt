package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Status card at the top of Security: "Protected", or "Less protected" with what is off.
 *
 * @param vaultState "vault locked", "vault open" or "no vault".
 */
@Composable internal fun SecurityHero(appLock: Boolean, blockScreenshots: Boolean, vaultState: String) {
    val c = LocalPandoraColors.current
    val strong = appLock && blockScreenshots
    val fg = if (strong) c.success else c.warning
    val shape = RoundedCornerShape(22.dp)
    Row(Modifier.fillMaxWidth().background(if (strong) c.successSoft else c.surface, shape).border(1.dp, c.border, shape).padding(16.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Box(Modifier.size(44.dp).border(1.5.dp, fg, RoundedCornerShape(14.dp)), contentAlignment = Alignment.Center) { PandoraIcon("shield", Modifier.size(22.dp), fg) }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(if (strong) "Protected" else "Less protected", style = PandoraType.headline, color = fg)
            Text("${if (appLock) "App lock on" else "App lock off"} · ${if (blockScreenshots) "no screenshots" else "screenshots on"} · $vaultState", style = PandoraType.caption, color = c.secondary)
        }
    }
}
