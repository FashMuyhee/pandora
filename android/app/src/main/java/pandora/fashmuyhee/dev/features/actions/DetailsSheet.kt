package pandora.fashmuyhee.dev.features.actions

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** File properties with real checksums, copy/compare and Show in folder navigation. */
@Composable internal fun DetailsSheet(state: ActionState, app: AppViewModel) {
    val model: DetailsViewModel = viewModel(key = "details:${state.targets.map { it.path }}", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = DetailsViewModel(state.targets) as T
    })
    val total by model.total.collectAsState()
    val hashes by model.hashes.collectAsState()
    val progress by model.progress.collectAsState()
    val running by model.running.collectAsState()
    val error by model.error.collectAsState()
    val context = LocalContext.current
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val item = state.targets.firstOrNull()
    DisposableEffect(Unit) { onDispose { model.cancel() } }
    SheetFrame("Details & checksums", state, app::dismissSheet) {
        SelectionContainer { Column {
            Text(if (state.targets.size == 1) item?.name ?: "File" else plural(state.targets.size, "item"), style = PandoraType.title)
            Text(formatBytes(total), style = PandoraType.body)
            if (item != null && state.targets.size == 1) {
                Text(item.path, style = PandoraType.caption)
                Text("Modified ${formatDate(item.modified)}", style = PandoraType.caption)
                Text(if (item.directory) "Folder" else "${item.name.substringAfterLast('.', "File").uppercase()} file", style = PandoraType.caption)
            }
        } }
        if (item != null) ActionRow("Show in folder", icon = "folder", onClick = { app.dismissSheet(); app.navigator.open(Destination("folder", File(item.path).parent ?: AppServices.files.root)) })
        if (state.targets.size == 1 && item?.directory == false) {
            if (running) { LinearProgressIndicator({ progress }, Modifier.fillMaxWidth()); OutlinedButton(model::cancel) { Text("Cancel checksums") } }
            else OutlinedButton(model::checksum) { Text(if (hashes.isEmpty()) "Calculate checksums" else "Recalculate") }
            if (error.isNotBlank()) Text(error, color = LocalPandoraColors.current.danger)
            hashes.forEach { (algorithm, value) ->
                SelectionContainer { Column { Text(algorithm, style = PandoraType.headline); Text(value, style = PandoraType.caption) } }
                Row {
                    TextButton({ clipboard.setPrimaryClip(ClipData.newPlainText(algorithm, value)); app.message("Checksum copied") }) { Text("Copy") }
                    TextButton({ val candidate = clipboard.primaryClip?.getItemAt(0)?.coerceToText(context)?.toString()?.trim(); app.message(if (value.equals(candidate, true)) "Checksums match" else "Checksums do not match") }) { Text("Compare clipboard") }
                }
            }
        }
    }
}
