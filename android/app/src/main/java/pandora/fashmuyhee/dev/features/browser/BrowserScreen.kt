package pandora.fashmuyhee.dev.features.browser

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Thin native folder, collection and search screen using the shared collapsing file header. */
@Composable internal fun BrowserScreen(destination: Destination, app: AppViewModel) {
    val browser: BrowserViewModel = viewModel(key = "browser:${destination.encode()}", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = BrowserViewModel(destination) as T
    })
    val state by browser.state.collectAsState()
    val options by browser.options.collectAsState()
    val filter by browser.filter.collectAsState()
    val query by browser.query.collectAsState()
    val selected by app.selection.collectAsState()
    var showOptions by remember { mutableStateOf(false) }
    val c = LocalPandoraColors.current
    LocationScaffold(state.title, state.subtitle, if (destination.screen == "files") null else ({ app.clearSelection(); app.navigator.back() }),
        search = if (browser.search) ({ OutlinedTextField(query, { browser.query.value = it }, label = { Text("Search files") }, modifier = Modifier.fillMaxWidth(), singleLine = true, keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search), trailingIcon = { if (query.isNotEmpty()) IconButton({ browser.query.value = "" }) { PandoraIcon("close") } }) }) else null,
        actions = {
            if (selected.isNotEmpty()) { Text("${selected.size}", style = PandoraType.headline); RoundAction("check", "Select all", { app.selectAll(state.items) }); RoundAction("close", "Clear selection", app::clearSelection) }
            else {
                if (!browser.search) RoundAction("search", "Search in folder", { app.navigator.open(Destination("search", if (browser.collection) AppServices.files.root else browser.path)) })
                RoundAction("viewOptions", "View options", { showOptions = true })
                if (!browser.collection && !browser.search) RoundAction("more", "Folder actions", { app.showSheet("folderMenu", listOf(fileItem(File(browser.path))), browser.path) })
            }
        }, eyebrow = if (!browser.collection && !browser.search && !browser.path.startsWith("content://")) ({ Breadcrumbs(browser.path) { app.navigator.open(Destination("folder", it)) } }) else null,
        chips = {
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                state.filters.forEach { (label, count) -> ChoiceChip(if (label == "All") label else "$label ${formatCount(count)}", filter == label, { browser.filter.value = label }) }
                SortChip(options.sort, options.order) { browser.setOptions(options.copy(order = if (options.order == "b") "a" else "b")) }
            }
        }) {
        when {
            state.loading -> item { Box(Modifier.fillMaxWidth().padding(48.dp), contentAlignment = Alignment.Center) { CircularProgressIndicator() } }
            state.error != null -> item { StatusMessage("Couldn't read files", state.error ?: "", action = "Try again", onAction = browser::refresh) }
            state.items.isEmpty() -> item { StatusMessage(if (browser.search && query.isBlank()) "Find a file" else if (browser.search) "No matches" else "No files here", if (browser.search) "Search by file name across your storage." else "Files added here will appear in this list.", if (browser.search) "search" else "folder") }
            else -> {
                val groups = state.groups.ifEmpty { linkedMapOf("" to state.items) }
                groups.forEach { (label, entries) ->
                    if (label.isNotBlank()) item(key = "group:$label") { Text(label, Modifier.padding(start = 20.dp, top = 20.dp, bottom = 8.dp), style = PandoraType.headline, color = c.secondary) }
                    if (options.layout == "list") items(entries, key = { it.path }) { item ->
                        Box(Modifier.padding(horizontal = 12.dp)) { FileRow(item, selected.any { it.path == item.path }, selected.isNotEmpty(), browser.collection || browser.search, { app.open(item) }, { app.select(item) }, { app.showSheet("actions", listOf(item)) }) }
                    } else items(entries.chunked(if (options.layout == "gallery") 2 else 3), key = { it.first().path }) { row ->
                        Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 5.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            row.forEach { item -> Box(Modifier.weight(1f)) { FileTile(item, selected.any { it.path == item.path }, selected.isNotEmpty(), options.layout == "gallery", { app.open(item) }, { app.select(item) }) } }
                            repeat((if (options.layout == "gallery") 2 else 3) - row.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                }
            }
        }
    }
    if (showOptions) ViewOptionsSheet(options, browser.collection, browser.perFolder, state.title, state.items.size, { view, default -> browser.setOptions(view, default) }, { showOptions = false })
}
