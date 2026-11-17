package pandora.fashmuyhee.dev.features.vault

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.IncomingFiles
import pandora.fashmuyhee.dev.ui.*

/** Native vault setup/recovery and the original collapsing, filtered three-column private-file browser. */
@Composable internal fun VaultScreen(app: AppViewModel, mode: String = "", onRecovered: () -> Unit = {}) {
    val model: VaultViewModel = viewModel(key = "vault:$mode", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = VaultViewModel(mode) as T
    })
    val state by model.state.collectAsState()
    val context = LocalContext.current
    var phrase by remember { mutableStateOf("") }
    var saved by remember { mutableStateOf(false) }
    var exportDialog by remember { mutableStateOf(false) }
    var exportFolder by remember { mutableStateOf("${AppServices.files.root}/Download") }
    var shred by remember { mutableStateOf(false) }
    LifecycleResumeEffect(Unit) { model.resume(); onPauseOrDispose {} }
    LaunchedEffect(state.stage) { if (state.stage == "browser" && app.pendingVaultImport.isNotEmpty()) { val paths = app.pendingVaultImport; app.pendingVaultImport = emptyList(); model.importFiles(paths, app) } }
    val picker = rememberLauncherForActivityResult(ActivityResultContracts.OpenMultipleDocuments()) { uris ->
        if (uris.isNotEmpty()) app.runWork { val items = uris.map { IncomingFiles.openCopy(context, it.toString()) }; model.importFiles(items.map { it.path }, app) }
    }
    when (state.stage) {
        "browser" -> {
            val filtered = state.items.filter { item -> when (state.filter) { "Photos" -> kindOf(item.name) == "image"; "Videos" -> kindOf(item.name) == "video"; "Docs" -> kindOf(item.name) in setOf("doc", "pdf", "sheet"); else -> true } }
            Box(Modifier.fillMaxSize()) {
                LocationScaffold("Vault", "${state.items.size} files · ${formatBytes(state.items.sumOf { it.size })}", { app.navigator.back() }, actions = {
                    RoundAction("plus", "Add files", { app.holdExternalLock = true; picker.launch(arrayOf("*/*")) })
                    RoundAction("lock", "Lock vault", model::lock)
                }, chips = { Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) { listOf("All", "Photos", "Videos", "Docs").forEach { ChoiceChip(it, state.filter == it, { model.filter(it) }) } } }) {
                    if (state.error.isNotBlank()) item { Text(state.error, Modifier.padding(20.dp), color = LocalPandoraColors.current.danger) }
                    if (state.busy) item { LinearProgressIndicator(Modifier.fillMaxWidth().padding(horizontal = 20.dp)) }
                    if (state.items.isEmpty() && !state.busy) item { StatusMessage("Your private space", "Add files here or use Move to Vault from a file's actions.", "vault") }
                    items(filtered.chunked(3), key = { it.first().id }) { row ->
                        Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 5.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            row.forEach { item -> Box(Modifier.weight(1f)) { FileTile(FileItem(item.thumbPath, item.name, size = item.size.toLong()), item.id in state.selected, state.selected.isNotEmpty(), onClick = { model.open(item, app) }, onSelect = { model.select(item.id) }) } }
                            repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
                if (state.selected.isNotEmpty()) Surface(Modifier.align(Alignment.BottomCenter).padding(16.dp), shape = androidx.compose.foundation.shape.RoundedCornerShape(28.dp), color = LocalPandoraColors.current.raised) {
                    Row(Modifier.padding(8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        RoundAction("close", "Clear selection", model::clearSelection)
                        RoundAction("move", "Move out", { exportDialog = true })
                        RoundAction("share", "Share decrypted copies", { model.share(app) })
                        RoundAction("trash", "Shred selected files", { shred = true })
                    }
                }
            }
        }
        "phrase" -> PageScaffold("Recovery phrase", "Keep these 24 words somewhere safe. They restore your vault after reinstalling.", { app.navigator.back() }) {
            item {
                GroupCard {
                    state.words.chunked(3).forEachIndexed { row, words ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            words.forEachIndexed { column, word ->
                                Text("${row * 3 + column + 1}. $word", Modifier.weight(1f), style = PandoraType.caption)
                            }
                        }
                    }
                }
            }
            item { SwitchSetting("I've saved my recovery phrase", "Anyone with these words can unlock your vault", saved, { saved = it }); Button({ model.savedPhrase(app) }, Modifier.fillMaxWidth(), enabled = saved) { Text("Continue") } }
        }
        "recover" -> PageScaffold("Recover vault", "Enter your 24 recovery words in their original order.", { app.navigator.back() }) {
            item { OutlinedTextField(phrase, { phrase = it }, Modifier.fillMaxWidth(), label = { Text("Recovery phrase") }, minLines = 5) }
            if (state.error.isNotBlank()) item { Text(state.error, color = LocalPandoraColors.current.danger) }
            item { Button({ model.recovery(phrase); phrase = "" }, Modifier.fillMaxWidth()) { Text("Set a new passcode") } }
        }
        else -> Column {
            Row(Modifier.fillMaxWidth().padding(12.dp)) { RoundAction("back", "Back", { app.navigator.back() }) }
            PasscodeForm(when (state.stage) { "setup" -> "Set up your vault"; "confirm", "newConfirm", "recoverConfirm" -> "Confirm passcode"; "newPin", "recoverPin" -> "New passcode"; else -> "Unlock vault" },
                if (state.stage == "setup") "Choose six digits for your encrypted private files." else "Enter your six-digit passcode.", state.busy, state.error, { model.submit(it, app, onRecovered) },
                if (state.stage == "unlock" && state.biometric) ({ model.biometric(app) }) else null, if (state.stage == "unlock") model::forgot else null)
        }
    }
    if (exportDialog) AlertDialog({ exportDialog = false }, title = { Text("Move out of Vault") }, text = { OutlinedTextField(exportFolder, { exportFolder = it }, label = { Text("Destination folder") }) }, confirmButton = { TextButton({ exportDialog = false; model.export(exportFolder, app) }) { Text("Move out") } }, dismissButton = { TextButton({ exportDialog = false }) { Text("Cancel") } })
    if (shred) AlertDialog({ shred = false }, title = { Text("Shred ${state.selected.size} files?") }, text = { Text("These encrypted files cannot be restored.") }, confirmButton = { TextButton({ shred = false; model.shred(app) }) { Text("Shred") } }, dismissButton = { TextButton({ shred = false }) { Text("Cancel") } })
}
