package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*

/** What the vault promises, shown under setup: per-file AES-256-GCM, Keystore key, hidden and screenshot-blocked. */
private val VAULT_FACTS = listOf(
    "lock" to "Each file is encrypted with AES-256-GCM. Names too.",
    "shield" to "The key lives in Android Keystore and never leaves this phone.",
    "eyeOff" to "Hidden from the gallery and other apps. Screenshots blocked.",
)

/** Step 1 of creating the vault: a six-digit passcode on the keypad, optional fingerprint, then Continue. */
@Composable internal fun VaultSetupScreen(state: VaultUi, model: VaultViewModel, onBack: () -> Unit) {
    val c = LocalPandoraColors.current
    var code by remember { mutableStateOf("") }
    val biometricAvailable = remember { AppServices.vault.status().biometricAvailable }
    var biometric by remember { mutableStateOf(biometricAvailable) }
    val left = 6 - code.length
    VaultPage("Create your vault", onBack, eyebrow = "Step 1 of 2",
        intro = when { state.error.isNotBlank() -> "Couldn't create the vault. Check storage access and try again."; left == 0 -> "Passcode set. You can change it later in Settings."; else -> "Choose a 6-digit passcode. It unlocks the vault when fingerprint is unavailable." },
        introColor = if (state.error.isNotBlank()) c.danger else null,
        footer = { PandoraButton({ model.create(code, biometric && biometricAvailable) }, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = left == 0 && !state.busy) {
            Text(when { state.busy -> "Creating…"; left == 0 -> "Continue"; else -> "$left more ${if (left == 1) "digit" else "digits"}" })
        } }) {
        PasscodeEntry(code, { code = it }, enabled = !state.busy, clearable = true)
        if (biometricAvailable) GroupCard(padded = false) { SwitchSetting("Unlock with fingerprint", "The passcode always works too", biometric, { biometric = it }, last = true) }
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            VAULT_FACTS.forEach { (icon, text) ->
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { PandoraIcon(icon, Modifier.size(16.dp), c.tertiary); Text(text, Modifier.weight(1f), style = PandoraType.caption, color = c.secondary) }
            }
        }
    }
}
