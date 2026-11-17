package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Amber note about a file's extension while it is unlocked.
 *
 * @param strong The extension is about to change, so the stronger amber is used.
 */
@Composable internal fun ExtensionNote(title: String, body: String, strong: Boolean) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(16.dp)
    Row(Modifier.fillMaxWidth().background(c.warning.copy(alpha = if (strong) .13f else .07f), shape).border(1.dp, c.warning.copy(alpha = if (strong) .4f else .2f), shape).padding(horizontal = 14.dp, vertical = 12.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        PandoraIcon("warn", Modifier.size(20.dp), c.warning)
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) { Text(title, style = PandoraType.label, color = c.warning); Text(body, style = PandoraType.subhead, color = c.secondary) }
    }
}
