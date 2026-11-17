package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.text.input.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Six-digit credential form; passcodes are never retained in saved UI state. */
@Composable internal fun PasscodeForm(title: String, detail: String, busy: Boolean, error: String, onSubmit: (String) -> Unit, onBiometric: (() -> Unit)? = null, onForgot: (() -> Unit)? = null) {
    var pin by remember(title) { mutableStateOf("") }
    Column(Modifier.fillMaxWidth().padding(28.dp), verticalArrangement = Arrangement.spacedBy(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(40.dp))
        PandoraIcon("vault", Modifier.size(40.dp), LocalPandoraColors.current.accent)
        Text(title, style = PandoraType.large)
        Text(detail, style = PandoraType.body, color = LocalPandoraColors.current.secondary)
        OutlinedTextField(pin, { pin = it.filter(Char::isDigit).take(6) }, Modifier.fillMaxWidth(), label = { Text("Six-digit passcode") }, keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.NumberPassword, imeAction = ImeAction.Done), visualTransformation = PasswordVisualTransformation(), singleLine = true, enabled = !busy)
        if (error.isNotBlank()) Text(error, color = LocalPandoraColors.current.danger)
        if (busy) LinearProgressIndicator(Modifier.fillMaxWidth())
        Button({ onSubmit(pin); pin = "" }, Modifier.fillMaxWidth(), enabled = pin.length == 6 && !busy) { Text("Continue") }
        if (onBiometric != null) OutlinedButton(onBiometric, Modifier.fillMaxWidth(), enabled = !busy) { PandoraIcon("fingerprint"); Spacer(Modifier.width(8.dp)); Text("Use fingerprint") }
        if (onForgot != null) TextButton(onForgot, enabled = !busy) { Text("Forgot passcode?") }
    }
}
