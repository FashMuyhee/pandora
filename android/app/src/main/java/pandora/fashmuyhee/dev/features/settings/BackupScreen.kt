package pandora.fashmuyhee.dev.features.settings

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextAlign
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.formatDate
import pandora.fashmuyhee.dev.ui.*

/** What a backup carries, and what it never does. */
private val includes = listOf("Appearance: theme, accent, motion and density", "Folder views, default sort and hidden files", "Pins, favourites and tags", "Trash period, Files & trash and Security switches")
private const val EXCLUDES = "Never included: your files, the vault or its keys, folder permissions."

/** Backup of settings: export the setup to a file in Download, or restore one on a new phone. */
@Composable internal fun BackupScreen(app: AppViewModel, model: SettingsViewModel = viewModel()) {
    val context = LocalContext.current
    val busy by model.busy.collectAsState()
    val revision by app.settings.revision.collectAsState()
    val at = remember(revision) { (app.settings.value("settings.backupAt", 0) as? Number)?.toLong() ?: 0L }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri -> if (uri != null) model.importBackup(context, uri, app) }
    PageScaffold("Backup of settings", onBack = { app.navigator.back() }, parent = "Settings") {
        item { GroupCard(padded = false) {
            PillActionRow("download", "Export settings", if (at > 0) "Last export ${formatDate(at)}" else "Not exported yet", "Export", { model.exportBackup(app) }, enabled = !busy)
            PillActionRow("restore", "Restore from file", "Pick a pandora-settings file", if (busy) "Restoring…" else "Restore",
                { app.holdExternalLock = true; picker.launch(arrayOf("application/json", "text/plain", "*/*")) }, enabled = !busy, last = true)
        } }
        item { SettingsSection("What's in a backup") { SettingGroup(EXCLUDES) { BulletList(includes) } } }
        item { Text("The file is plain JSON in Download. Keep it, or move it to your new phone.", Modifier.fillMaxWidth(), style = PandoraType.caption, color = LocalPandoraColors.current.tertiary, textAlign = TextAlign.Center) }
    }
}
