package pandora.fashmuyhee.dev.features.settings

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*

/** Existing version, privacy, diagnostics and open-source information. */
@Composable internal fun AboutScreen(app: AppViewModel, model: SettingsViewModel = viewModel()) {
    var info by remember { mutableStateOf("") }
    PageScaffold("About Pandora", "Every file on your phone, calm and in order.", { app.navigator.back() }) {
        item { GroupCard {
            Text("Pandora ${BuildConfig.VERSION_NAME}", style = PandoraType.title)
            ActionRow("What's new", icon = "info", onClick = { info = "Pandora now runs as a native Kotlin app, keeping the existing file manager features and design." })
            ActionRow("Privacy", "No account, ads or tracking", "vault", { info = "Pandora works offline. Files stay on your device unless you share them or enable Wi-Fi transfer. Wi-Fi transfer serves files to authenticated browsers on your local network. Vault files are encrypted on the device. Logs are exported only when you choose to export them." })
            ActionRow("Export logs", "Save this process's diagnostics to Download", "download", { model.exportLogs(app) })
            ActionRow("Open-source licences", icon = "doc", onClick = { info = "Pandora: MIT.\n\nAndroidX, Jetpack Compose, Kotlin, kotlinx.coroutines, Media3, Coil, MMKV, Tink, zip4j, Apache Commons Compress and ZXing: Apache License 2.0.\n\nXZ for Java: 0BSD.\n\nGeist and Geist Mono: SIL Open Font License 1.1.\n\nThird-party copyright and licence notices are retained in the source distribution." })
        } }
    }
    if (info.isNotBlank()) AlertDialog({ info = "" }, confirmButton = { TextButton({ info = "" }) { Text("Close") } }, title = { Text("Pandora") }, text = { Text(info) })
}
