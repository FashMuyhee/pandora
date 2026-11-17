package pandora.fashmuyhee.dev.features.search

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.initializer
import androidx.lifecycle.viewmodel.viewModelFactory
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.ui.*

/** Filename search with pinned filters, match highlighting and expandable result groups. */
@Composable internal fun SearchScreen(folder: String, app: AppViewModel) {
    val model: SearchViewModel = viewModel(key = "search:$folder", factory = viewModelFactory { initializer { SearchViewModel(folder) } })
    val text by model.query.collectAsState()
    val active by model.filters.collectAsState()
    val results by model.results.collectAsState()
    val scanning by model.scanning.collectAsState()
    val indexError by model.indexError.collectAsState()
    val selection by app.selection.collectAsState()
    val query = text.trim()
    val current = results?.takeIf { it.query == query && it.filters == active }
    val count = current?.groups?.values?.sumOf { it.size } ?: 0
    val colors = LocalPandoraColors.current
    var expandedGroups by rememberSaveable(query) { mutableStateOf<List<SearchGroup>>(emptyList()) }

    LocationScaffold("Search", "", { app.clearSelection(); app.navigator.back() },
        search = { SearchField(text) { model.query.value = it } },
        actions = {
            if (selection.isNotEmpty()) RoundAction("close", "Clear selection", app::clearSelection)
        },
        chips = {
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                SearchFilter.entries.filter { it != SearchFilter.Location || folder.isNotBlank() }.forEach { filter ->
                    ChoiceChip(if (filter in active) filter.on else filter.off, filter in active, { model.toggle(filter) })
                }
            }
        }) {
        item("summary") {
            val summary = when {
                !model.hasAccess -> "Search needs All files access"
                indexError != null && count == 0 -> indexError.orEmpty()
                query.isBlank() -> "Type a name to search your phone"
                scanning && (current == null || count == 0) -> "Preparing the search index…"
                current == null -> "Searching…"
                else -> "${plural(count, "result")} for “$query”" + if (current.truncated) " (first 500 matches)" else ""
            }
            Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 12.dp).semantics { liveRegion = LiveRegionMode.Polite }) {
                Text(summary, style = PandoraType.subhead, color = colors.secondary)
                if (current != null && count > 0) Text("${current.elapsedMs} ms", style = PandoraType.code, color = colors.tertiary)
            }
        }
        if (current != null && count == 0 && !scanning && indexError == null) item("empty") {
            StatusMessage("No matches", if (active.isEmpty()) "Try another file name." else "Try another file name or change the filters.", "search")
        }
        SearchGroup.entries.forEach { group ->
            val files = current?.groups?.get(group).orEmpty()
            if (files.isEmpty()) return@forEach
            val expanded = group in expandedGroups
            item("group:${group.name}") {
                Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp).heightIn(min = 44.dp),
                    verticalAlignment = Alignment.CenterVertically) {
                    Text("${group.title} · ${files.size}", Modifier.weight(1f).semantics { heading() }, style = PandoraType.label)
                    if (files.size > 5) TextButton(
                        { expandedGroups = if (expanded) expandedGroups - group else expandedGroups + group },
                        Modifier.heightIn(min = 44.dp).semantics {
                            contentDescription = if (expanded) "Show fewer ${group.title}" else "Show all ${group.title}"
                        }) {
                        Text(if (expanded) "Show less" else "Show all ${files.size}", color = colors.accent)
                    }
                }
            }
            items(if (expanded) files else files.take(5), key = { it.path }) { file ->
                val name = buildAnnotatedString {
                    val start = file.name.indexOf(query, ignoreCase = true)
                    if (start < 0) append(file.name)
                    else {
                        append(file.name.substring(0, start))
                        withStyle(SpanStyle(color = colors.accent, background = colors.accentSoft)) {
                            append(file.name.substring(start, start + query.length))
                        }
                        append(file.name.substring(start + query.length))
                    }
                }
                Box(Modifier.padding(horizontal = 12.dp)) {
                    FileRow(file, selection.any { it.path == file.path }, selection.isNotEmpty(), true,
                        { app.open(file) }, { app.select(file) }, { app.showSheet("actions", listOf(file)) }, displayName = name)
                }
            }
        }
    }
}
