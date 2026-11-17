package pandora.fashmuyhee.dev.features.receive

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.actions.FolderPicker
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Save to Pandora: files another app shared, copied into a chosen folder without overwriting anything. */
@Composable internal fun ReceiveScreen(app: AppViewModel) {
    val items = remember { app.incoming }
    val model: ReceiveViewModel = viewModel(key = "receive:${items.hashCode()}", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T =
            ReceiveViewModel(items, app.recentDestinations().firstOrNull { File(it).isDirectory } ?: "${AppServices.files.root}/Download") as T
    })
    val state by model.state.collectAsState()
    val c = LocalPandoraColors.current
    val cache = LocalContext.current.cacheDir
    var picking by remember { mutableStateOf(false) }
    val done = state.phase == Phase.DONE
    val phase by rememberUpdatedState(state.phase)
    // Private copies are deleted on close, except mid-save, when the copy is still reading them.
    DisposableEffect(Unit) { onDispose { if (phase != Phase.WORKING) { model.cleanup(cache); app.incoming = emptyList() } } }
    if (picking) {
        BackHandler { picking = false }
        Box(Modifier.fillMaxSize().background(c.ground)) { FolderPicker("Save to", plural(items.size, "file"), "Choose this folder", state.folder, { null }, { model.choose(it); picking = false }) }
        return
    }
    Column(Modifier.fillMaxSize().background(c.ground)) {
        Box(Modifier.padding(start = 8.dp, top = 16.dp).height(48.dp), contentAlignment = Alignment.CenterStart) { BackButton({ app.navigator.back() }, label = "Close") }
        Column(Modifier.padding(horizontal = 20.dp).padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text("Shared with Pandora", style = PandoraType.subhead, color = c.tertiary)
            Text("Save ${plural(items.size, "file")}", Modifier.semantics { heading() }, style = PandoraType.large)
            val bytes = items.sumOf { it.size.coerceAtLeast(0) }
            if (bytes > 0) Text(formatBytes(bytes), style = PandoraType.code, color = c.secondary)
        }
        LazyColumn(Modifier.weight(1f), contentPadding = PaddingValues(horizontal = 20.dp, vertical = 12.dp)) {
            if (items.isEmpty()) item { Text("Nothing to save. Share files to Pandora from another app.", style = PandoraType.callout, color = c.tertiary) }
            itemsIndexed(items, key = { i, item -> "${item.path}#$i" }) { _, item -> IncomingRow(item) }
        }
        HorizontalDivider(color = c.separator)
        Column(Modifier.padding(horizontal = 20.dp).padding(top = 14.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            FolderChoice(state.folder) { picking = true }
            if (done) ValidationHint(HintTone.OK, "Saved to ${displayPath(state.folder)}${if (state.failed > 0) " · ${state.failed} couldn't be read" else ""}")
            else if (state.failed > 0) ValidationHint(HintTone.BAD, "Couldn't read the shared files. Try sharing them again.")
            if (done) Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PandoraButton({ app.navigator.back() }, Modifier.weight(1f).heightIn(min = 52.dp), secondary = true) { Text("Done") }
                PandoraButton({ app.navigator.back(); app.navigator.open(Destination("folder", state.folder)) }, Modifier.weight(1f).heightIn(min = 52.dp)) { Text("Open folder") }
            } else PhaseButton(state.phase, listOf("Save ${plural(items.size, "file")} here", "Saving…", "Saved"), { model.save(app::rememberDestination) }, Modifier.fillMaxWidth(), enabled = items.isNotEmpty())
        }
    }
}
