package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.input.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Restore with the recovery phrase, then a new passcode: "Forgot passcode" from a lock screen, or a
 * vault whose keys are missing after a reinstall.
 * @param forgot Chooses the "Forgot passcode" wording over "Restore your vault".
 */
@Composable internal fun VaultRestoreScreen(state: VaultUi, model: VaultViewModel, forgot: Boolean, onBack: () -> Unit, onRecovered: () -> Unit) {
    val c = LocalPandoraColors.current
    var text by remember { mutableStateOf("") }
    var code by remember { mutableStateOf("") }
    if (state.stage == "recoverPin" || state.stage == "recoverConfirm") {
        VaultPage("New passcode", { code = ""; model.backToPhrase() }, eyebrow = "Step 2 of 2", intro = "Choose a 6-digit passcode for this phone. Fingerprint can be turned on later in Settings.",
            footer = { PandoraButton({ model.restore(code, onRecovered); code = "" }, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = code.length == 6 && !state.busy) { Text(if (state.busy) "Opening…" else "Open vault") } }) {
            PasscodeEntry(code, { code = it }, enabled = !state.busy, clearable = true)
        }
        return
    }
    val count = parsePhrase(text).size
    VaultPage(if (forgot) "Forgot passcode" else "Restore your vault", onBack, eyebrow = "Step 1 of 2",
        intro = if (forgot) "Enter your 24-word recovery phrase to open the vault, then choose a new passcode. Fingerprint unlock is turned off until you set it up again."
        else "Pandora found a vault on this phone, but not its keys (Pandora was reinstalled or its data cleared). Enter your 24-word recovery phrase.",
        footer = { PandoraButton({ model.recovery(text) }, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = count == PHRASE_LENGTH) { Text("Continue") } }) {
        OutlinedTextField(text, { text = it; if (state.error.isNotBlank()) model.clearError() }, Modifier.fillMaxWidth().heightIn(min = 180.dp), placeholder = { Text("orbit velvet harbor …") }, label = { Text("Recovery phrase") },
            isError = state.error.isNotBlank(), shape = RoundedCornerShape(18.dp), textStyle = PandoraType.body,
            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.None, autoCorrectEnabled = false, keyboardType = KeyboardType.Password))
        Text(state.error.ifBlank { "$count of $PHRASE_LENGTH words" }, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = PandoraType.caption, color = if (state.error.isNotBlank()) c.danger else c.tertiary)
    }
}
