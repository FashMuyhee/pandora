package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** One round quick action: key passed to the handler, icon, label, and whether its toggle is on. */
internal data class QuickAction(val key: String, val icon: String, val label: String, val active: Boolean = false)

/** Row of 56 dp round quick buttons (Share, Copy, Move, Pin); toggles that are on use the accent. */
@Composable internal fun QuickActions(actions: List<QuickAction>, onRun: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth()) {
        actions.forEach { a ->
            Column(Modifier.weight(1f).clickable(role = Role.Button) { onRun(a.key) }.semantics(mergeDescendants = true) { if (a.key == "pin") stateDescription = if (a.active) "On" else "Off" },
                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(56.dp).clip(CircleShape).background(if (a.active) c.accentSoft else c.raised), contentAlignment = Alignment.Center) {
                    PandoraIcon(a.icon, Modifier.size(22.dp), if (a.active) c.accent else c.text, fill = if (a.active) c.accent else androidx.compose.ui.graphics.Color.Transparent)
                }
                Text(a.label, style = PandoraType.caption, color = if (a.active) c.accent else c.secondary)
            }
        }
    }
}
