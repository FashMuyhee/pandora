package pandora.fashmuyhee.dev.features.viewer

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.selection.SelectionContainer
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.unit.*
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Numbered source and Markdown preview, with find, floating edit controls and safe discard navigation. */
@Composable internal fun TextScreen(path: String, app: AppViewModel) {
    val model: TextViewModel = viewModel(key = "text:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = TextViewModel(path) as T
    })
    val state by model.state.collectAsState()
    val list = rememberLazyListState()
    var find by remember { mutableStateOf(false) }
    var discard by remember { mutableStateOf(false) }
    var leaving by remember { mutableStateOf(false) }
    var line by remember { mutableIntStateOf(0) }
    val language = remember(path) { textLanguage(File(path).name) }
    var preview by remember { mutableStateOf(language == "Markdown") }
    val c = LocalPandoraColors.current
    val bottomSpace = if (LocalDensity.current.fontScale >= 1.5f) 220.dp else 104.dp
    val back: () -> Unit = { if (state.dirty) { leaving = true; discard = true } else { app.navigator.back(); Unit } }
    LaunchedEffect(path) { model.refresh() }
    LaunchedEffect(state.hits, state.hit) { state.hits.getOrNull(state.hit)?.let { line = it; list.scrollToItem(it) } }
    BackHandler(state.dirty, back)
    Box(Modifier.fillMaxSize().background(c.ground)) {
        Column(Modifier.fillMaxSize()) {
            ViewerToolbar(path, app, onBack = back, subtitle = if (state.editing) "Editing${if (state.dirty) " · unsaved" else ""}" else "${plural(state.lines.size, "line")} · ${formatBytes(state.bytes)}", controls = {
                if (language == "Markdown" && !state.editing) ViewerButton("eye", if (preview) "Show source" else "Preview formatting", { preview = !preview; find = false }, selected = preview)
                if (!preview) ViewerButton("search", "Find in file", { find = !find }, selected = find, enabled = !state.loading && !state.editing && state.error.isBlank())
            })
            if (find && !state.editing) ViewerFindBar("Find in file", state.query, model::search, if (state.hits.isEmpty()) "0" else "${state.hit + 1} / ${state.hits.size}", { model.next(-1) }, { model.next(1) })
            when {
                state.loading -> StatusMessage("Opening text…", "Reading this file.", "doc")
                state.tooLarge -> StatusMessage("Too large to preview", "Pandora previews text up to 2 MB.", "doc", "Open with", { app.external { AppServices.storage.openWith(path) } })
                state.error.isNotBlank() && !state.editing -> StatusMessage("Can't read this file", state.error, "doc", "Open with", { app.external { AppServices.storage.openWith(path) } })
                preview && !state.editing -> MarkdownPreview(state.blocks)
                state.editing -> {
                    if (state.error.isNotBlank()) Text(state.error, Modifier.padding(20.dp), color = c.danger)
                    TextButton({ leaving = false; if (state.dirty) discard = true else model.discard() }) { Text("Cancel editing") }
                    OutlinedTextField(state.text, model::update, Modifier.fillMaxWidth().weight(1f).padding(horizontal = 20.dp).padding(bottom = bottomSpace), textStyle = TextStyle(fontFamily = PandoraType.mono, fontSize = 13.sp), enabled = !state.saving, label = { Text("File contents") })
                }
                else -> {
                    Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp, vertical = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        ChoiceChip("Wrap", state.wrap, model::wrap)
                        ViewerChips(listOf(language, state.encoding, state.endings))
                    }
                    HorizontalDivider(color = c.separator)
                    LazyColumn(state = list, contentPadding = PaddingValues(start = 12.dp, end = 20.dp, top = 12.dp, bottom = bottomSpace), modifier = Modifier.weight(1f).then(if (!state.wrap) Modifier.horizontalScroll(rememberScrollState()) else Modifier)) {
                        itemsIndexed(state.lines) { index, text ->
                            Row(Modifier.fillMaxWidth().background(if (index == line) c.surface else c.ground).clickable { line = index }.padding(vertical = 3.dp)) {
                                Text("${index + 1}", Modifier.width(46.dp), style = PandoraType.code, color = c.secondary)
                                SelectionContainer { Text(remember(text, c.dark, state.query, find) { syntaxText(text, c.dark, if (find) state.query else "", language !in setOf("Plain text", "Markdown", "CSV", "Log", "Subtitles")) }, style = TextStyle(fontFamily = PandoraType.mono, fontSize = 13.sp, lineHeight = 20.sp), softWrap = state.wrap) }
                            }
                        }
                    }
                }
            }
        }
        if (!state.loading && !state.tooLarge && (state.error.isBlank() || state.editing) && !preview) TextStatusBar(state.editing, line + 1, state.saving, !path.contains("/vault-open/") && state.editable, Modifier.align(Alignment.BottomCenter)) {
                find = false
                if (state.editing) model.save { app.message("File saved"); AppServices.files.changed() } else model.edit()
        }
    }
    if (discard) AlertDialog({ discard = false }, title = { Text("Discard changes?") }, text = { Text("Your unsaved edits will be lost.") }, confirmButton = { TextButton({ model.discard(); discard = false; if (leaving) app.navigator.back() }) { Text("Discard") } }, dismissButton = { TextButton({ discard = false }) { Text("Keep editing") } })
}
