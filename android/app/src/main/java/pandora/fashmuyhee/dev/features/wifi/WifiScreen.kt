package pandora.fashmuyhee.dev.features.wifi

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.ui.*

/** Status line wording for the server's start errors. */
private val errors = mapOf("noWifi" to "Connect this phone to Wi-Fi (or turn on its hotspot), then start again.", "port" to "Couldn't open a port for the server. Try again in a moment.")

/** Wi-Fi transfer: address, PIN and QR, the connected browser, activity, and a pinned Start/Stop button. */
@Composable internal fun WifiScreen(app: AppViewModel, model: WifiViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val state by model.state.collectAsState()
    val qr by model.qr.collectAsState()
    val context = LocalContext.current
    var copied by remember { mutableStateOf(false) }
    LaunchedEffect(copied) { if (copied) { delay(1500); copied = false } }
    val status = if (state.running) "Running · open it on the same Wi-Fi" else if (state.error.isNotBlank()) errors[state.error] ?: "Stopped" else "Not running · tap Start server to share over Wi-Fi"
    Box(Modifier.fillMaxSize()) {
        PageScaffold("Wi-Fi transfer", onBack = { app.navigator.back() }, gap = 16.dp) {
            item { Row(Modifier.offset(y = (-6).dp).semantics { liveRegion = LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StatusDot(if (state.running) c.success else c.tertiary); Text(status, style = PandoraType.callout, color = c.secondary)
            } }
            item { WifiConnectCard(state, qr, copied) {
                (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Pandora Wi-Fi transfer", state.url)); copied = true
            } }
            state.clients.firstOrNull()?.takeIf { state.running }?.let { client -> item { WifiClientCard(client) } }
            item { WifiActivity(state.log.toList()) }
        }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().background(c.ground).padding(start = 20.dp, end = 20.dp, top = 10.dp, bottom = 16.dp)) {
            PandoraButton({ if (state.running) model.stop() else model.start() }, Modifier.fillMaxWidth(), secondary = state.running) {
                Text(if (state.running) "Stop server" else "Start server", style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold))
            }
        }
    }
}
