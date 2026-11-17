package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** APK identity, expandable permission review and signature, with a fixed installer/extraction footer. */
@Composable internal fun ApkScreen(path: String, app: AppViewModel) {
    val model: ApkViewModel = viewModel(key = "apk:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = ApkViewModel(path) as T
    })
    val info by model.info.collectAsState()
    val error by model.error.collectAsState()
    val extracting by model.extracting.collectAsState()
    val bytes by model.bytes.collectAsState()
    var all by remember { mutableStateOf(false) }
    val c = LocalPandoraColors.current
    LifecycleResumeEffect(path) { model.refresh(); onPauseOrDispose {} }
    Column(Modifier.fillMaxSize().background(c.ground)) {
        ViewerToolbar(path, app, title = "APK details", subtitle = File(path).name)
        val apk = info
        when {
            apk == null -> StatusMessage(if (error.isBlank()) "Reading APK…" else "Can't read this APK", error.ifBlank { "Reading package details." }, "apk")
            apk.error.isNotBlank() -> StatusMessage("Can't read this APK", "It may be damaged, incomplete or a split APK bundle.", "apk", "Open with", { app.external { AppServices.storage.openWith(path) } })
            else -> {
                LazyColumn(Modifier.weight(1f), contentPadding = PaddingValues(horizontal = 20.dp, vertical = 16.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    item { Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (apk.iconPath.isNotBlank()) AsyncImage(File(apk.iconPath), null, Modifier.size(88.dp)) else IconWell("apk", 88.dp, 24.dp, background = c.kind("apk").bg, color = c.kind("apk").fg)
                        Text(apk.label, style = PandoraType.title, textAlign = TextAlign.Center)
                        Text(apk.packageName, style = PandoraType.code, color = c.secondary, textAlign = TextAlign.Center)
                        Text("${File(path).name} · ${File(path).parentFile?.name.orEmpty()}", style = PandoraType.caption, color = c.secondary, textAlign = TextAlign.Center)
                        ViewerChips(listOf("v${apk.versionName} (${apk.versionCode.toLong()})", formatBytes(bytes), androidVersionLabel(apk.minSdk.toInt())) + apk.abis.joinToString(", ").let { if (it.isBlank()) emptyList() else listOf(it) })
                    } }
                    item { Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Permissions", style = PandoraType.headline)
                        Text("${apk.permissions.size} requested${apk.permissions.count { it.sensitive }.let { if (it > 0) " · $it sensitive" else "" }}", style = PandoraType.caption, color = c.secondary)
                    } }
                    if (apk.permissions.isEmpty()) item { Text("This app asks for no permissions.", style = PandoraType.subhead, color = c.secondary) }
                    items(if (all) apk.permissions.toList() else apk.permissions.take(5), key = { it.name }) { permission -> ApkPermissionRow(permission) }
                    if (apk.permissions.size > 5) item { TextButton({ all = !all }) { Text(if (all) "Show fewer" else "Show all ${apk.permissions.size}") } }
                    item { Text("Signature", style = PandoraType.headline) }
                    item { ApkSignature(apk, app) }
                }
                Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 16.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedButton({ model.extract(app) }, Modifier.weight(1f).heightIn(min = 54.dp), enabled = !extracting && !path.contains("/vault-open/")) { Text(if (extracting) "Extracting…" else "Extract") }
                    if (apk.installedVersion.isNotBlank()) OutlinedButton({ app.external { AppServices.storage.launchApp(apk.packageName) } }, Modifier.weight(1f).heightIn(min = 54.dp)) { Text("Open") }
                    Button({ model.install(app) }, Modifier.weight(1f).heightIn(min = 54.dp), colors = ButtonDefaults.buttonColors(containerColor = c.text, contentColor = c.ground)) { Text(if (apk.installedVersion.isBlank()) "Install" else if (apk.installedVersion == apk.versionName) "Reinstall" else "Update") }
                }
            }
        }
    }
}
