package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Original Trash file-location screen with restore, retention chips and confirmed permanent deletion. */
@Composable internal fun TrashScreen(app: AppViewModel, model: TrashViewModel = viewModel()) {
    val items by model.items.collectAsState()
    val loading by model.loading.collectAsState()
    val error by model.error.collectAsState()
    var selected by remember { mutableStateOf<Set<String>>(emptySet()) }
    var filter by remember { mutableStateOf("All") }
    var deleting by remember { mutableStateOf<List<TrashItem>?>(null) }
    val days = app.settings.number("trash.retentionDays", 30)
    val filtered = items.filter { filter == "All" || kindOf(it.name) == filter }
    val targets = items.filter { it.key in selected }.ifEmpty { items }
    LocationScaffold("Trash", "${plural(items.size, "item")} · ${formatBytes(items.sumOf { it.size })}", { app.navigator.back() }, actions = {
        if (items.isNotEmpty()) { RoundAction("restore", "Restore selected or all", { model.restore(targets, app); selected = emptySet() }); RoundAction("trash", "Delete selected or empty trash", { deleting = targets }) }
    }, chips = {
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            (listOf("All") + items.map { kindOf(it.name) }.distinct()).forEach { ChoiceChip(it.replaceFirstChar { char -> char.uppercase() }, filter == it, { filter = it }) }
            ChoiceChip(if (days == 0) "Keep until deleted" else "$days days", false, { app.navigator.open(pandora.fashmuyhee.dev.navigation.Destination("fileSettings")) })
        }
    }) {
        if (loading) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
        if (error.isNotBlank()) item { StatusMessage("Couldn't read Trash", error, "trash") }
        if (items.isEmpty() && !loading) item { StatusMessage("Trash is empty", "Deleted files appear here until you restore or permanently remove them.", "trash") }
        items(filtered, key = { it.key }) { item ->
            Column(Modifier.padding(horizontal = 12.dp, vertical = 4.dp)) {
                FileRow(FileItem(item.stored.path, item.name, item.directory, item.size, item.deleted), item.key in selected, true,
                    onClick = { selected = selected + item.key }, onSelect = { selected = if (item.key in selected) selected - item.key else selected + item.key }, onMore = { selected = selected + item.key })
                val remaining = days - ((System.currentTimeMillis() - item.deleted) / 86_400_000).toInt()
                Text(if (days == 0) "Kept until you delete it" else if (remaining <= 1) "Deletes tomorrow" else "Deletes in $remaining days", Modifier.padding(start = 64.dp), style = PandoraType.caption, color = LocalPandoraColors.current.secondary)
            }
        }
    }
    deleting?.let { targetsToDelete -> AlertDialog({ deleting = null }, title = { Text(if (targetsToDelete.size == items.size) "Empty Trash?" else "Delete permanently?") }, text = { Text("${targetsToDelete.size} items cannot be restored after this.") }, confirmButton = { TextButton({ model.delete(targetsToDelete, app); deleting = null; selected = emptySet() }) { Text("Delete permanently", color = LocalPandoraColors.current.danger) } }, dismissButton = { TextButton({ deleting = null }) { Text("Cancel") } }) }
}
