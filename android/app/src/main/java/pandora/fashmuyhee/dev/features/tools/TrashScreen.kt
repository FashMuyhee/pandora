package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Auto-delete periods the retention pill steps through. */
private val periods = listOf(7, 30, 60, 0)

/** Trash: size and auto-delete card, recently deleted items to select, restore, or delete for good after confirming. */
@Composable internal fun TrashScreen(app: AppViewModel, model: TrashViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val items by model.items.collectAsState()
    val loading by model.loading.collectAsState()
    val error by model.error.collectAsState()
    val revision by app.settings.revision.collectAsState()
    var selected by remember { mutableStateOf<Set<String>>(emptySet()) }
    var deleting by remember { mutableStateOf<List<TrashItem>?>(null) }
    val days = remember(revision) { app.settings.number("trash.retentionDays", 30) }
    val chosen = items.filter { it.key in selected }
    LocationScaffold("Trash", "${plural(items.size, "item")} · ${formatBytes(items.sumOf { it.size })}", { app.navigator.back() }, eyebrow = { Text("Tools / Trash", style = PandoraType.subhead, color = c.tertiary) }, actions = {
        if (chosen.isNotEmpty()) { RoundAction("restore", "Restore selected", { model.restore(chosen, app); selected = emptySet() }); RoundAction("trash", "Delete selected forever", { deleting = chosen }) }
        if (items.isNotEmpty()) Text(if (chosen.size == items.size) "Deselect" else "Select all", Modifier.clickable { selected = if (chosen.size == items.size) emptySet() else items.map { it.key }.toSet() }.padding(horizontal = 12.dp, vertical = 10.dp),
            style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold))
    }) {
        item { Box(Modifier.padding(horizontal = 20.dp)) { TrashStorageCard(items, days, { app.settings.put("trash.retentionDays", periods[(periods.indexOf(days) + 1) % periods.size]) }) { deleting = items } } }
        if (loading) item { LinearProgressIndicator(Modifier.fillMaxWidth().padding(20.dp)) }
        if (error.isNotBlank()) item { StatusMessage("Couldn't read Trash", error, "trash") }
        if (items.isEmpty() && !loading) item {
            Column(Modifier.fillMaxWidth().padding(top = 72.dp, start = 40.dp, end = 40.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                IconWell("trash", 88.dp, 28.dp, c.control, c.secondary, iconSize = 38.dp, strokeWidth = 1.6f)
                Text("Trash is empty", Modifier.padding(top = 18.dp), style = PandoraType.title.copy(fontSize = 22.sp, letterSpacing = (-.5).sp))
                Text("Deleted files wait here before they are gone for good.", Modifier.padding(top = 8.dp), style = PandoraType.bodyRegular.copy(lineHeight = 22.sp), color = c.secondary, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
            }
        }
        items(items, key = { it.key }) { item -> Box(Modifier.padding(horizontal = 12.dp)) { TrashRow(item, item.key in selected, days) { selected = if (item.key in selected) selected - item.key else selected + item.key } } }
    }
    deleting?.let { targets -> AlertDialog({ deleting = null }, title = { Text(if (targets.size == items.size) "Empty Trash?" else "Delete permanently?") }, text = { Text("${plural(targets.size, "item")} cannot be restored after this.") },
        confirmButton = { TextButton({ model.delete(targets, app); deleting = null; selected = emptySet() }) { Text("Delete permanently", color = c.danger) } }, dismissButton = { TextButton({ deleting = null }) { Text("Cancel") } }) }
}
