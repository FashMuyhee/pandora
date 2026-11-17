package pandora.fashmuyhee.dev.features.settings

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*
import pandora.fashmuyhee.dev.files.formatDate

/** Exports and restores the existing portable settings, favourites, pins and tags backup. */
@Composable internal fun BackupScreen(app: AppViewModel, model: SettingsViewModel = viewModel()) {
    val context = LocalContext.current
    val busy by model.busy.collectAsState()
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri -> if (uri != null) model.importBackup(context, uri, app) }
    PageScaffold("Backup & restore", "Keep your preferences and shortcuts", { app.navigator.back() }) {
        item { GroupCard {
            Text("Includes appearance, file settings, pins, favourites and tags. Files, vault contents and device-bound folder permissions are kept separately.", style = PandoraType.body, color = LocalPandoraColors.current.secondary)
            val at = (app.settings.value("settings.backupAt", 0) as? Number)?.toLong() ?: 0
            if (at > 0) Text("Last export ${formatDate(at)}", style = PandoraType.caption)
            ActionRow("Export settings", "Saves a JSON file in Download", "download", { if (!busy) model.exportBackup(app) })
            ActionRow("Restore settings", "Choose a Pandora settings backup", "restore", { if (!busy) { app.holdExternalLock = true; picker.launch(arrayOf("application/json", "text/plain", "*/*")) } })
            if (busy) LinearProgressIndicator()
        } }
    }
}
