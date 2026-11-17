package pandora.fashmuyhee.dev.features.archives

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Read-only archive file-location browser with inner folders, selection, password entry and the Extract sheet. */
@Composable internal fun ArchiveScreen(path: String, app: AppViewModel) {
    val model: ArchiveViewModel = viewModel(key = "archive:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = ArchiveViewModel(path) as T
    })
    val state by model.state.collectAsState()
    var password by remember { mutableStateOf("") }
    var rememberPassword by remember { mutableStateOf(false) }
    val ok = state.info?.status == ArchiveStatus.OK
    val archive = remember(path) { File(path).let { FileItem(path, it.name, false, it.length(), it.lastModified()) } }
    fun extract(entries: Set<String>) = app.showSheet("extract", listOf(archive), entries = entries)
    DisposableEffect(path) { onDispose { model.leave() } }
    BackHandler(state.prefix.isNotBlank()) { model.parent() }
    val entries = state.info?.entries?.filter { it.path.startsWith(state.prefix) && it.path != state.prefix } ?: emptyList()
    val children = entries.groupBy { it.path.removePrefix(state.prefix).trimEnd('/').substringBefore('/') }.map { (child, matches) ->
        val full = state.prefix + child
        val folder = matches.any { it.isDirectory || it.path.removePrefix(state.prefix).trimEnd('/').contains('/') }
        FileItem(if (folder) "$full/" else full, child, folder, matches.sumOf { it.size.toLong() }, matches.maxOfOrNull { it.modifiedMs.toLong() } ?: 0)
    }.sortedWith(compareBy<FileItem> { !it.directory }.thenBy { it.name.lowercase() })
    Box(Modifier.fillMaxSize()) {
    LocationScaffold(if (state.prefix.isBlank()) File(path).name else state.prefix.trimEnd('/').substringAfterLast('/'), "${plural(children.size, "item")} · ${formatBytes(entries.sumOf { it.size })}", { if (!model.parent()) app.navigator.back() }, actions = { if (ok) RoundAction("download", "Extract archive", { extract(emptySet()) }) }, chips = {
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            ChoiceChip(File(path).name, state.prefix.isBlank(), { model.open("") })
            if (state.prefix.isNotBlank()) ChoiceChip(state.prefix, true, { model.parent() })
            ChoiceChip("${state.info?.format ?: "Archive"} · Read only", false, { app.message("Extract files to open or edit them") })
        }
    }) {
        when {
            state.loading -> item { Box(Modifier.fillMaxWidth().padding(40.dp)) { CircularProgressIndicator() } }
            state.info?.status in setOf(ArchiveStatus.NEEDSPASSWORD, ArchiveStatus.WRONGPASSWORD) -> item { Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(if (state.info?.status == ArchiveStatus.WRONGPASSWORD) "Wrong password" else "This archive needs a password", style = PandoraType.title)
                OutlinedTextField(password, { password = it }, label = { Text("Archive password") }, visualTransformation = PasswordVisualTransformation(), singleLine = true)
                SwitchSetting("Remember until Pandora closes", "Stored in memory for this session only", rememberPassword, { rememberPassword = it })
                Button({ model.inspect(password, rememberPassword); password = "" }) { Text("Unlock archive") }
            } }
            state.error.isNotBlank() || state.info?.status != ArchiveStatus.OK -> item { StatusMessage("Couldn't open archive", state.error.ifBlank { "This archive is damaged or its format isn't supported." }, "archive", "Try again", { model.inspect("", false) }) }
            children.isEmpty() -> item { StatusMessage("Empty archive folder", "No files in this folder.", "archive") }
            else -> items(children, key = { it.path }) { item -> Box(Modifier.padding(horizontal = 12.dp)) { FileRow(item, item.path in state.selected, state.selected.isNotEmpty(), onClick = { if (item.directory) model.open(item.path) else model.select(item.path) }, onSelect = { model.select(item.path) }, onMore = { extract(setOf(item.path)) }) } }
        }
    }
    if (ok) ArchiveExtractBar(state.selected.size, model.selectedBytes(), { extract(emptySet()) }, { extract(state.selected) }, Modifier.align(Alignment.BottomCenter))
    }
}
