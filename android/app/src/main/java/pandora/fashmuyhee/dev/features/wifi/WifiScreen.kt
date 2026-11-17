package pandora.fashmuyhee.dev.features.wifi

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** Original on/off transfer flow, real QR/address/PIN, connected browsers and upload/download activity. */
@Composable internal fun WifiScreen(app: AppViewModel, model: WifiViewModel = viewModel()) {
    val state by model.state.collectAsState()
    val qr by model.qr.collectAsState()
    val context = LocalContext.current
    PageScaffold("Wi-Fi transfer", "Share with a browser on the same Wi-Fi", { app.navigator.back() }) {
        item { GroupCard {
            SwitchSetting("Wi-Fi transfer", if (state.running) "On${if (state.network.isNotBlank()) " · ${state.network}" else ""}" else "Off. Files are only served while this is on.", state.running, { if (it) model.start() else model.stop() })
            if (state.error.isNotBlank()) Text(when (state.error) { "noWifi" -> "Connect to Wi-Fi or enable a hotspot, then try again."; "port" -> "Couldn't open the transfer server. Try again."; else -> state.error }, color = LocalPandoraColors.current.danger)
            if (state.running) {
                qr?.let { Image(it.asImageBitmap(), "QR code for ${state.url}", Modifier.size(200.dp).align(Alignment.CenterHorizontally).background(Color.White)) }
                Text(state.url, style = PandoraType.title)
                Text("PIN ${state.pin}", style = PandoraType.large)
                Text("Open this address on your computer, then enter the PIN. Keep Pandora's Wi-Fi transfer on while sending files.", style = PandoraType.body, color = LocalPandoraColors.current.secondary)
                OutlinedButton({ (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Pandora Wi-Fi transfer", state.url)); app.message("Address copied") }) { Text("Copy address") }
            }
        } }
        if (state.running) {
            item { GroupCard { SectionHeading("Connected browsers"); if (state.clients.isEmpty()) Text("Waiting for a browser…", style = PandoraType.body, color = LocalPandoraColors.current.secondary); state.clients.forEach { Text("${it.ip} · ${it.agent}", style = PandoraType.caption) } } }
            item { GroupCard { SectionHeading("Activity"); if (state.log.isEmpty()) Text("Uploads and downloads appear here.", style = PandoraType.body, color = LocalPandoraColors.current.secondary); state.log.forEach { entry -> Column { Text("${if (entry.upload) "Upload" else "Download"} · ${entry.name}", style = PandoraType.body); Text("${formatBytes(entry.bytes)} of ${formatBytes(entry.total)} · ${entry.state}", style = PandoraType.caption, color = LocalPandoraColors.current.secondary) } } } }
        }
    }
}
