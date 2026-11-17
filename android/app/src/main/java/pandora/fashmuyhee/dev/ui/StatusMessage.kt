package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp

/** Empty, permission and error states with a concrete recovery action when available. */
@Composable internal fun StatusMessage(title: String, detail: String, icon: String = "folder", action: String? = null, onAction: () -> Unit = {}) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxWidth().padding(vertical = 48.dp, horizontal = 20.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(64.dp).background(c.raised, RoundedCornerShape(20.dp)), contentAlignment = Alignment.Center) { PandoraIcon(icon, Modifier.size(28.dp), c.secondary) }
        Text(title, style = PandoraType.title)
        Text(detail, style = PandoraType.body, color = c.secondary)
        if (action != null) PandoraButton(onAction) { Text(action) }
    }
}
