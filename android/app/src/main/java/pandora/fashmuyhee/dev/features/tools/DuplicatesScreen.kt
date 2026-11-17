package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Confirmed duplicate groups, with an explicit keep-copy choice and Trash review. */
@Composable internal fun DuplicatesScreen(app: AppViewModel) {
    val state by DuplicatesRepository.state.collectAsState()
    val entries by AppServices.files.entries.collectAsState()
    var filter by remember { mutableStateOf("All") }
    var keep by remember { mutableStateOf<Map<String, String?>>(emptyMap()) }
    val existing = remember(entries) { entries.map { it.path }.toSet() }
    val groups = state.groups.map { group -> group.copy(files = group.files.filter { it.path in existing }) }.filter { it.files.size > 1 }
    val filtered = groups.filter { filter == "All" || kindOf(it.files[0].name) == filter }
    val removals = groups.flatMap { group -> val kept = if (keep.containsKey(group.digest)) keep[group.digest] else group.files[0].path; if (kept == null) emptyList() else group.files.filterNot { it.path == kept } }
    LaunchedEffect(Unit) { if (!state.scanned && !state.running) DuplicatesRepository.start(entries) }
    LocationScaffold("Duplicates", "${groups.size} groups · ${formatBytes(removals.sumOf { it.size })} in extra copies", { app.navigator.back() }, actions = { RoundAction(if (state.running) "stop" else "refresh", if (state.running) "Cancel scan" else "Rescan duplicates", { if (state.running) DuplicatesRepository.cancel() else DuplicatesRepository.start(entries) }) }, chips = {
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { (listOf("All") + groups.map { kindOf(it.files[0].name) }.distinct()).forEach { ChoiceChip(it.replaceFirstChar { char -> char.uppercase() }, filter == it, { filter = it }) } }
    }) {
        if (state.running) item { Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { LinearProgressIndicator(Modifier.fillMaxWidth()); Text("Checking ${state.done} of ${state.total} files", style = PandoraType.body) } }
        if (state.error.isNotBlank()) item { StatusMessage("Couldn't finish scanning", state.error, action = "Try again", onAction = { DuplicatesRepository.start(entries) }) }
        if (filtered.isEmpty() && !state.running) item { StatusMessage("No duplicate files", "Only byte-identical files are grouped here.", "duplicates") }
        items(filtered, key = { it.digest }) { group ->
            val kept = if (keep.containsKey(group.digest)) keep[group.digest] else group.files[0].path
            Box(Modifier.padding(horizontal = 20.dp, vertical = 8.dp)) { GroupCard {
                SectionHeading("${group.files.size} identical files", "Keep all", { keep = keep + (group.digest to null) })
                group.files.forEach { file -> Row(verticalAlignment = Alignment.CenterVertically) {
                    RadioButton(file.path == kept, { keep = keep + (group.digest to file.path) })
                    Box(Modifier.weight(1f)) { FileRow(file, onClick = { app.open(file) }, onSelect = { keep = keep + (group.digest to file.path) }, onMore = { app.showSheet("actions", listOf(file)) }, showLocation = true) }
                } }
            } }
        }
        if (removals.isNotEmpty()) item { Button({ app.showSheet("delete", removals) }, Modifier.fillMaxWidth().padding(20.dp)) { Text("Move ${removals.size} extra copies to Trash") } }
    }
}
