package pandora.fashmuyhee.dev.features.viewer

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.*
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*
import kotlinx.coroutines.launch

/** Virtualized numbered text/code viewer with wrapping, search and encoding-preserving editing. */
@Composable internal fun TextScreen(path: String, app: AppViewModel) {
    val model: TextViewModel = viewModel(key = "text:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = TextViewModel(path) as T
    })
    val state by model.state.collectAsState()
    val list = rememberLazyListState()
    var find by remember { mutableStateOf(false) }
    var discard by remember { mutableStateOf(false) }
    val c = LocalPandoraColors.current
    LaunchedEffect(state.hits, state.hit) { state.hits.getOrNull(state.hit)?.let { list.scrollToItem(it) } }
    BackHandler(state.dirty) { discard = true }
    Column(Modifier.fillMaxSize().padding(horizontal = 12.dp)) {
        ViewerToolbar(path, app, onBack = { if (state.dirty) discard = true else app.navigator.back() })
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            ChoiceChip(state.encoding, false, { app.message("Original text encoding is preserved when saving") })
            ChoiceChip(state.endings, false, { app.message("Original line endings are preserved when saving") })
            ChoiceChip("Wrap", state.wrap, model::wrap)
            ChoiceChip("Find", find, { find = !find })
            if (!state.editing && !path.contains("/vault-open/")) TextButton(model::edit, enabled = !state.loading && !state.tooLarge) { Text("Edit") }
        }
        if (state.error.isNotBlank()) Text(state.error, color = c.danger)
        when {
            state.loading -> CircularProgressIndicator()
            state.tooLarge -> StatusMessage("This file is over 2 MB", "Open it in another app to view or edit it.", "doc", "Open with", { app.external { AppServices.storage.openWith(path) } })
            state.editing -> {
                Row { Button({ model.save { app.message("File saved"); AppServices.files.changed() } }, enabled = state.dirty) { Text("Save") }; TextButton({ if (state.dirty) discard = true else model.discard() }) { Text("Cancel") } }
                OutlinedTextField(state.text, model::update, Modifier.fillMaxWidth().weight(1f), textStyle = TextStyle(fontFamily = PandoraType.mono, fontSize = 13.sp), label = { Text("File contents") })
            }
            else -> {
                if (find) Row {
                    OutlinedTextField(state.query, model::search, Modifier.weight(1f), label = { Text("Find in file") }, singleLine = true)
                    TextButton({ model.next(-1) }) { Text("Previous") }; TextButton({ model.next(1) }) { Text("Next") }
                }
                if (find) Text(if (state.hits.isEmpty()) "No matches" else "${state.hit + 1} of ${state.hits.size} matching lines", style = PandoraType.caption, color = c.secondary)
                LazyColumn(state = list, contentPadding = PaddingValues(bottom = 40.dp), modifier = Modifier.weight(1f).then(if (!state.wrap) Modifier.horizontalScroll(rememberScrollState()) else Modifier)) {
                    itemsIndexed(state.lines) { index, line ->
                        Row(Modifier.fillMaxWidth().padding(vertical = 3.dp)) {
                            Text("${index + 1}", Modifier.width(46.dp), style = TextStyle(fontFamily = PandoraType.mono, fontSize = 12.sp), color = c.tertiary)
                            SelectionContainer { Text(remember(line, c.dark, state.query) { syntaxText(line, c.dark, state.query) }, style = TextStyle(fontFamily = PandoraType.mono, fontSize = 13.sp, lineHeight = 20.sp), softWrap = state.wrap) }
                        }
                    }
                }
            }
        }
    }
    if (discard) AlertDialog({ discard = false }, title = { Text("Discard changes?") }, text = { Text("Your unsaved edits will be lost.") }, confirmButton = { TextButton({ model.discard(); discard = false }) { Text("Discard") } }, dismissButton = { TextButton({ discard = false }) { Text("Keep editing") } })
}
