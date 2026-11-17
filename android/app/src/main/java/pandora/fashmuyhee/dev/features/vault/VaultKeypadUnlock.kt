package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.ui.*

/** Keypad unlock in front of a protected vault page, such as showing the recovery phrase again. */
@Composable internal fun VaultKeypadUnlock(title: String, prompt: String, state: VaultUi, model: VaultViewModel, app: AppViewModel) {
    val c = LocalPandoraColors.current
    var code by remember { mutableStateOf("") }
    LaunchedEffect(state.error) { code = "" }
    VaultPage(title, { app.navigator.back() }, intro = state.error.ifBlank { prompt }, introColor = if (state.error.isNotBlank()) c.danger else null) {
        PasscodeEntry(code, { code = it }, enabled = !state.busy, error = state.error.isNotBlank()) { model.submit(it, app) }
        if (state.biometric) OutlinedButton({ model.biometric(app) }, Modifier.fillMaxWidth().heightIn(min = 48.dp), enabled = !state.busy) { PandoraIcon("fingerprint"); Spacer(Modifier.width(8.dp)); Text("Use fingerprint") }
    }
}
