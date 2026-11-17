package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp

/**
 * Dots over the keypad for a six-digit code held by the caller; never saved in UI state.
 * @param onComplete Called once the sixth digit is entered.
 */
@Composable internal fun PasscodeEntry(code: String, onCode: (String) -> Unit, enabled: Boolean = true, error: Boolean = false, clearable: Boolean = false, onComplete: (String) -> Unit = {}) {
    Column(Modifier.fillMaxWidth().padding(top = 24.dp), verticalArrangement = Arrangement.spacedBy(28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        PasscodeDots(code.length, error = error)
        Keypad({ digit -> if (code.length < 6) { val next = code + digit; onCode(next); if (next.length == 6) onComplete(next) } }, { onCode(code.dropLast(1)) }, if (clearable && code.isNotEmpty()) ({ onCode("") }) else null, enabled)
    }
}
