package pandora.fashmuyhee.dev.features.vault

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.features.actions.RadioRow
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Delete vault, after the passcode: restore every file to the folder it came from (the default) or
 * shred them, then confirm. Nothing is deleted until every file is restored or removed.
 */
@Composable internal fun DeleteVaultScreen(state: VaultUi, model: VaultViewModel, app: AppViewModel) {
    val c = LocalPandoraColors.current
    var restore by remember { mutableStateOf(true) }
    var confirm by remember { mutableStateOf(false) }
    val count = state.items.size
    val files = plural(count, "file")
    VaultPage("Delete vault", { app.navigator.back() },
        intro = if (count == 0) "The vault is empty. Deleting it removes its keys and recovery phrase. App lock turns off, because it uses the vault passcode."
        else "The vault holds $files (${formatBytes(state.items.sumOf { it.size.toLong() })}). Choose what happens to them, then delete the vault. App lock turns off, because it uses the vault passcode.",
        footer = { PandoraButton({ confirm = true }, Modifier.fillMaxWidth().heightIn(min = 56.dp), enabled = !state.busy, danger = true) { Text(if (state.busy) "Deleting…" else "Delete vault") } }) {
        if (count > 0) GroupCard(padded = false) {
            RadioRow("Restore $files", "Decrypted back to the folders they came from, or Download if a folder is gone. Nothing is overwritten.", restore, { restore = true })
            RadioRow("Shred $files", "Deleted with the vault. They can't be recovered.", !restore, { restore = false }, last = true)
        }
        if (state.busy) LinearProgressIndicator(Modifier.fillMaxWidth())
        if (state.error.isNotBlank()) ValidationHint(HintTone.BAD, state.error)
    }
    if (confirm) AlertDialog({ confirm = false },
        title = { Text("Delete the vault?") },
        text = { Text(when { count == 0 -> "Its keys and recovery phrase are removed. You can create a new vault later."; restore -> "$files will be restored first. Then the vault, its keys and recovery phrase are removed."; else -> "$files will be shredded with the vault. This can't be undone." }) },
        confirmButton = { TextButton({ confirm = false; model.deleteVault(restore, app) }) { Text(if (count > 0 && !restore) "Shred and delete" else "Delete vault", color = c.danger) } },
        dismissButton = { TextButton({ confirm = false }) { Text("Cancel") } })
}
