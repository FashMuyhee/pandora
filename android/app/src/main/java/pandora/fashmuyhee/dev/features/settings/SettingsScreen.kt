package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.lifecycle.compose.LifecycleResumeEffect
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Settings hub in the original General, Privacy & power and Data sections. */
@Composable internal fun SettingsScreen(app: AppViewModel) {
    val c = LocalPandoraColors.current
    val context = LocalContext.current
    val revision by app.settings.revision.collectAsState()
    val theme = remember(revision) { app.settings.obj("settings.theme") }
    var full by remember { mutableStateOf(AppServices.storage.hasAllFilesAccess()) }
    LifecycleResumeEffect(Unit) { full = AppServices.storage.hasAllFilesAccess(); onPauseOrDispose {} }
    val folders = remember(full) { context.contentResolver.persistedUriPermissions.size }
    fun open(screen: String) = app.navigator.open(Destination(screen))
    PageScaffold("Settings", onBack = { app.navigator.back() }) {
        item { SettingsSection("General") {
            GroupCard(padded = false) {
                SettingsRow("palette", "Appearance", appearanceSummary(theme), { open("appearance") })
                SettingsRow("sdCard", "Storage access", if (full) "All files" else if (folders > 0) plural(folders, "picked folder") else "No access yet",
                    onClick = if (full) null else ({ AppServices.storage.openAllFilesAccessSettings() }),
                    status = if (full) c.success to "All good" else c.warning to "Limited")
                SettingsRow("trash", "Files & trash", "Trash, hidden files, default view", { open("fileSettings") }, last = true)
            }
        } }
        item { SettingsSection("Privacy & power") {
            GroupCard(padded = false) {
                SettingsRow("vault", "Security & vault", "App lock and private files", { open("security") })
                SettingsRow("wifi", "Wi-Fi transfer", "Share files with a browser on your network", { open("wifi") })
                SettingsRow("chip", "AI", "On-device only · cloud off", soon = true, last = true)
            }
        } }
        item { SettingsSection("Data") {
            GroupCard(padded = false) {
                SettingsRow("refresh", "Backup of settings", "Export and restore your setup", { open("backup") })
                SettingsRow("info", "About", "Licenses, logs, version", { open("about") }, value = BuildConfig.VERSION_NAME, last = true)
            }
        } }
        item { Text("Pandora keeps settings on this phone. No account, no analytics.", Modifier.fillMaxWidth(), style = PandoraType.caption, color = c.tertiary, textAlign = TextAlign.Center) }
    }
}
