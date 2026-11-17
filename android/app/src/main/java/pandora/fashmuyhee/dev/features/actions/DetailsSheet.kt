package pandora.fashmuyhee.dev.features.actions

import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.delay
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Label and value rows of the details table for one item, or a summary for several. */
private fun detailRows(items: List<FileItem>, total: Long): List<Pair<String, String>> {
    val item = items.singleOrNull() ?: return listOf("Items" to plural(items.size, "item"), "Size" to formatBytes(total))
    val rows = mutableListOf<Pair<String, String>>()
    if (item.directory) { rows += "Kind" to "Folder"; if (item.children >= 0) rows += "Contains" to plural(item.children, "item") }
    else { rows += "Kind" to (item.name.substringAfterLast('.', "").uppercase().ifEmpty { "File" }); rows += "Size" to "${formatBytes(item.size)} (${formatCount(item.size)} bytes)" }
    if (item.modified > 0) rows += "Modified" to formatDateTime(item.modified)
    if (item.name.startsWith('.')) rows += "Visibility" to "Hidden"
    File(item.path).parent?.let { rows += "Location" to it }
    if (item.directory) rows += "Path" to item.path
    return rows
}

/** Details for a file or folder: header, the details table, checksums for files, and Show in folder. */
@Composable internal fun DetailsSheet(state: ActionState, app: AppViewModel) {
    val model: DetailsViewModel = viewModel(key = "details:${state.targets.map { it.path }}", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = DetailsViewModel(state.targets) as T
    })
    val c = LocalPandoraColors.current
    val total by model.total.collectAsState()
    val hashes by model.hashes.collectAsState()
    val progress by model.progress.collectAsState()
    val running by model.running.collectAsState()
    val error by model.error.collectAsState()
    var matched by remember { mutableStateOf<String?>(null) }
    var copied by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(copied) { if (copied != null) { delay(1500); copied = null } }
    val context = LocalContext.current
    val clipboard = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
    val item = state.targets.firstOrNull() ?: return
    val single = state.targets.size == 1
    DisposableEffect(Unit) { onDispose { model.cancel() } }
    val separator = c.separator
    SheetFrame("", state, app::dismissSheet) {
        SheetTitle(if (single) item.name else plural(state.targets.size, "item"), if (single && !item.directory) formatBytes(item.size) else if (single) (if (item.children >= 0) plural(item.children, "item") else "Folder") else formatBytes(total),
            mono = true, leading = { if (single) FileThumbnail(item, Modifier.size(52.dp)) })
        val rows = detailRows(state.targets, total)
        GroupCard(padded = false, bordered = false) { rows.forEachIndexed { i, (label, value) ->
            Row(Modifier.fillMaxWidth().drawBehind { if (i < rows.lastIndex) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }.padding(horizontal = 16.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(label, Modifier.width(80.dp), style = PandoraType.callout, color = c.tertiary)
                SelectionContainer(Modifier.weight(1f)) { Text(value, style = PandoraType.callout) }
            }
        } }
        if (single && !item.directory) ChecksumSection(hashes, running, progress, matched, copied, model::checksum, model::cancel,
            { algorithm -> clipboard.setPrimaryClip(ClipData.newPlainText(algorithm, hashes[algorithm])); copied = algorithm }) {
            val candidate = clipboard.primaryClip?.getItemAt(0)?.coerceToText(context)?.toString()?.trim()
            matched = hashes.entries.firstOrNull { it.value.equals(candidate, true) }?.key
            if (matched == null) app.message("The clipboard doesn't match any checksum")
        }
        if (error.isNotBlank()) Text(error, style = PandoraType.caption, color = c.danger)
        GroupCard(padded = false, bordered = false) {
            ListRow("Show in folder", leading = { PandoraIcon("folder") }, chevron = true, last = true, onClick = { app.dismissSheet(); app.navigator.open(Destination("folder", File(item.path).parent ?: AppServices.files.root)) })
        }
    }
}
