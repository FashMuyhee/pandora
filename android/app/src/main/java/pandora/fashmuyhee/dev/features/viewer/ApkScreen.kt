package pandora.fashmuyhee.dev.features.viewer

import android.content.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Existing APK inspector, including sensitive permissions, certificate, installer and extraction. */
@Composable internal fun ApkScreen(path: String, app: AppViewModel) {
    val model: ApkViewModel = viewModel(key = "apk:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = ApkViewModel(path) as T
    })
    val info by model.info.collectAsState()
    val error by model.error.collectAsState()
    val extracting by model.extracting.collectAsState()
    val context = LocalContext.current
    LifecycleResumeEffect(path) { model.refresh(); onPauseOrDispose {} }
    PageScaffold(info?.label?.ifBlank { "APK details" } ?: "APK details", info?.packageName ?: "", { app.navigator.back() }, actions = { RoundAction("share", "Share APK", { app.external { AppServices.storage.shareFile(path) } }) }) {
        if (info == null) item { if (error.isBlank()) CircularProgressIndicator() else StatusMessage("Couldn't inspect APK", error, "apk") }
        info?.let { apk ->
            if (apk.error.isNotBlank()) item { StatusMessage("Couldn't inspect APK", apk.error, "apk") }
            else {
                item { GroupCard {
                    if (apk.iconPath.isNotBlank()) AsyncImage(File(apk.iconPath), null, Modifier.size(76.dp))
                    Text("${apk.versionName} (${apk.versionCode.toLong()})", style = PandoraType.title)
                    Text("Minimum API ${apk.minSdk.toInt()} · Target API ${apk.targetSdk.toInt()}", style = PandoraType.body)
                    Text(if (apk.abis.isEmpty()) "No native libraries" else apk.abis.joinToString(" · "), style = PandoraType.caption)
                    if (apk.installedVersion.isNotBlank()) Text("Installed ${apk.installedVersion} · ${if (apk.sameSigner) "same signing certificate" else "different signing certificate"}", style = PandoraType.caption)
                    Button({ model.install(app) }, Modifier.fillMaxWidth()) { Text(if (apk.installedVersion.isBlank()) "Install" else if (apk.installedVersion == apk.versionName) "Reinstall" else "Update") }
                    if (apk.installedVersion.isNotBlank()) OutlinedButton({ app.external { AppServices.storage.launchApp(apk.packageName) } }, Modifier.fillMaxWidth()) { Text("Open app") }
                    OutlinedButton({ model.extract(app) }, Modifier.fillMaxWidth(), enabled = !extracting) { Text(if (extracting) "Extracting…" else "Extract APK") }
                } }
                item { GroupCard {
                    SectionHeading("Signing certificate")
                    SelectionContainer { Column { Text(apk.certSubject.ifBlank { "No certificate" }, style = PandoraType.caption); Text(apk.certSha256, style = PandoraType.caption) } }
                    if (apk.certSha256.isNotBlank()) TextButton({ (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("Certificate SHA-256", apk.certSha256)); app.message("Certificate fingerprint copied") }) { Text("Copy SHA-256") }
                } }
                item { GroupCard {
                    SectionHeading("Permissions · ${apk.permissions.size}")
                    apk.permissions.sortedByDescending { it.sensitive }.forEach { permission -> Column {
                        Text(permission.label.ifBlank { permission.name.substringAfterLast('.') }, style = PandoraType.body, color = if (permission.sensitive) LocalPandoraColors.current.danger else LocalPandoraColors.current.text)
                        Text(permission.name, style = PandoraType.caption, color = LocalPandoraColors.current.secondary)
                    } }
                } }
            }
        }
    }
}
