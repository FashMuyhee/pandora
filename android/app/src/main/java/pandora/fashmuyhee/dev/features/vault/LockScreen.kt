package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*

/**
 * The original lock screen for the vault and app lock: fingerprint first when enabled, otherwise
 * dots and keypad, wrong-try messages and a live countdown while too many tries are blocked.
 * @param message The last attempt's problem, or "" for the normal prompt.
 * @param onBiometric Offered, and tried once on entry, when fingerprint unlock is on.
 */
@Composable internal fun LockScreen(title: String, status: String, footnote: String, busy: Boolean, message: String, onPasscode: (String) -> Unit, onBiometric: (() -> Unit)? = null, onBack: (() -> Unit)? = null, onForgot: (() -> Unit)? = null) {
    val c = LocalPandoraColors.current
    var pin by remember { mutableStateOf(onBiometric == null) }
    var code by remember { mutableStateOf("") }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    val until = remember(message, now) { AppServices.vault.status().lockedUntilMs.toLong() }
    val blocked = until > now
    LaunchedEffect(Unit) { onBiometric?.invoke() }
    LaunchedEffect(message, busy) { if (!busy) code = "" }
    LaunchedEffect(blocked) { while (blocked) { delay(1000); now = System.currentTimeMillis() } }
    val line = when { blocked -> "Too many tries. Try again in ${formatWait(until - now)}"; message.isNotBlank() -> message; pin -> "Enter your 6-digit passcode"; else -> status }
    Column(Modifier.fillMaxSize().background(c.ground).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(top = 16.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.fillMaxWidth().height(48.dp), contentAlignment = Alignment.CenterStart) { if (onBack != null) BackButton(onBack, Modifier.offset(x = (-12).dp)) }
        Column(Modifier.padding(top = if (pin) 4.dp else 56.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Box(Modifier.padding(bottom = 6.dp).size(64.dp).background(c.surface, RoundedCornerShape(20.dp)).border(1.dp, c.border, RoundedCornerShape(20.dp)), contentAlignment = Alignment.Center) { PandoraIcon("lock", Modifier.size(26.dp), c.text) }
            Text(title, Modifier.semantics { heading() }, style = PandoraType.large)
            Text(line, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, style = PandoraType.callout, color = if (blocked || message.isNotBlank()) c.danger else c.secondary, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
        }
        Spacer(Modifier.height(28.dp))
        if (pin) {
            PasscodeEntry(code, { code = it }, enabled = !busy && !blocked, error = message.isNotBlank() && code.isEmpty()) { onPasscode(it) }
            Row(Modifier.padding(top = 20.dp), horizontalArrangement = Arrangement.spacedBy(28.dp)) {
                if (onBiometric != null) TextButton(onBiometric, enabled = !busy) { Text("Use fingerprint", style = PandoraType.label, color = c.accent) }
                if (onForgot != null) TextButton(onForgot, enabled = !busy) { Text("Forgot passcode?", style = PandoraType.label, color = c.secondary) }
            }
        } else Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Box(Modifier.size(96.dp).clip(CircleShape).background(c.surface).border(1.dp, c.border, CircleShape).clickable(role = Role.Button) { onBiometric?.invoke() }.semantics { contentDescription = "Unlock with fingerprint" }, contentAlignment = Alignment.Center) {
                PandoraIcon("fingerprint", Modifier.size(40.dp), c.accent, strokeWidth = 1.6f)
            }
            Text("Touch the sensor", style = PandoraType.callout, color = c.secondary)
            TextButton({ pin = true }, Modifier.padding(top = 18.dp)) { Text("Use passcode", style = PandoraType.label, color = c.text) }
        }
        Row(Modifier.padding(top = 24.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            PandoraIcon("shield", Modifier.size(13.dp), c.tertiary); Text(footnote, style = PandoraType.caption, color = c.tertiary)
        }
    }
}
