package pandora.fashmuyhee.dev.features.vault

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.services.IncomingFiles
import pandora.fashmuyhee.dev.ui.*

/** Native vault setup/recovery and the original collapsing, filtered three-column private-file browser. */
@Composable internal fun VaultScreen(app: AppViewModel, mode: String = "", onRecovered: () -> Unit = {}) {
    val model: VaultViewModel = viewModel(key = "vault:$mode", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = VaultViewModel(mode) as T
    })
    val state by model.state.collectAsState()
    val context = LocalContext.current
    var shred by remember { mutableStateOf(false) }
    LifecycleResumeEffect(Unit) { model.resume(); onPauseOrDispose {} }
    var pickedPaths by remember { mutableStateOf(emptyList<String>()) }
    LaunchedEffect(state.stage, state.busy, pickedPaths) {
        if (state.stage == "browser" && !state.busy) {
            val paths = (app.pendingVaultImport + pickedPaths).distinct()
            if (paths.isNotEmpty()) {
                app.pendingVaultImport = emptyList()
                pickedPaths = emptyList()
                model.importFiles(paths, app)
            }
        }
    }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        if (uris.isNotEmpty()) app.runWork {
            pickedPaths = uris.map { IncomingFiles.openCopy(context, it.toString()).path }
        }
    }
    // Change-passcode and show-phrase modes get their own keypad pages instead of the generic unlock form.
    val page = when {
        mode == "change" && state.stage in setOf("unlock", "newPin", "newConfirm") -> "change"
        mode == "recovery" && state.stage == "unlock" -> "recoveryUnlock"
        mode == "delete" && state.stage == "unlock" -> "deleteUnlock"
        else -> state.stage
    }
    when (page) {
        "browser" -> VaultBrowser(state, model, { app.navigator.back() },
            { app.holdExternalLock = true; picker.launch(arrayOf("*/*")) }, { model.open(it, app) },
            { model.export(app) }, { model.share(app) }, { shred = true })
        "phrase" -> RecoveryPhraseScreen(state.words, setup = mode != "recovery", { model.savedPhrase(app) }, { app.navigator.back() })
        "recover", "recoverPin", "recoverConfirm" -> VaultRestoreScreen(state, model, forgot = mode == "reset" || AppServices.vault.status().ready, { app.navigator.back() }, onRecovered)
        "change" -> ChangePasscodeScreen(state, model, app)
        "deleteUnlock" -> VaultKeypadUnlock("Delete vault", "Enter your passcode to delete the vault.", state, model, app)
        "delete" -> DeleteVaultScreen(state, model, app)
        "recoveryUnlock" -> VaultKeypadUnlock("Recovery phrase", "Enter your passcode to show the 24 words.", state, model, app)
        "setup", "confirm" -> VaultSetupScreen(state, model) { app.navigator.back() }
        else -> LockScreen("Vault", "Private files · locked", "AES-256 · hidden from gallery · screenshots blocked", state.busy, state.error, { model.submit(it, app, onRecovered) },
            if (state.biometric) ({ model.biometric(app) }) else null, { app.navigator.back() }, model::forgot)
    }
    if (shred && state.stage == "browser" && state.selected.isNotEmpty()) AlertDialog({ shred = false }, title = { Text("Shred ${state.selected.size} files?") }, text = { Text("These encrypted files cannot be restored.") }, confirmButton = { TextButton({ shred = false; model.shred(app) }) { Text("Shred") } }, dismissButton = { TextButton({ shred = false }) { Text("Cancel") } })
}
