package pandora.fashmuyhee.dev.features.vault

import androidx.compose.runtime.*
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.ui.LocalPandoraColors

/** Change passcode (also the app lock's): current, new, then the new one again, on the keypad. */
@Composable internal fun ChangePasscodeScreen(state: VaultUi, model: VaultViewModel, app: AppViewModel) {
    var code by remember { mutableStateOf("") }
    LaunchedEffect(state.stage, state.error) { code = "" }
    val c = LocalPandoraColors.current
    VaultPage("Change passcode", { app.navigator.back() }, intro = state.error.ifBlank { changePrompt(state.stage) }, introColor = if (state.error.isNotBlank()) c.danger else null) {
        PasscodeEntry(code, { code = it }, enabled = !state.busy, error = state.error.isNotBlank()) { model.submit(it, app) }
    }
}
