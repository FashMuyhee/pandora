package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

/** Cancel plus a twice-as-wide primary action at the bottom of form sheets. */
@Composable internal fun SheetFooterButtons(onCancel: () -> Unit, primary: String, enabled: Boolean, onPrimary: () -> Unit, danger: Boolean = false, cancel: String = "Cancel") {
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        PandoraButton(onCancel, Modifier.weight(1f), secondary = true) { Text(cancel) }
        PandoraButton(onPrimary, Modifier.weight(2f), enabled = enabled, danger = danger) { Text(primary) }
    }
}
