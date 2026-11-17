package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.data.objects
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.ui.*

/** Longest tag name, as in the original. */
private const val TAG_NAME_MAX = 24

/** Tags sheet: apply tags to every chosen item and create new ones; changes save as you go. */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun TagsSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val revision by app.settings.revision.collectAsState()
    val data = remember(revision) { app.settings.obj("files.tags") }
    var name by remember { mutableStateOf("") }
    var color by remember { mutableStateOf(tagColors.first().second) }
    val n = state.targets.size
    val paths = state.targets.map { it.path }.toSet()
    val tagged = (data.optJSONArray("items")?.objects() ?: emptyList()).filter { it.optString("path") in paths }
        .flatMap { item -> item.optJSONArray("tags")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList() }.groupingBy { it }.eachCount()
    val tags = data.optJSONArray("tags")?.objects() ?: emptyList()
    val trimmed = name.trim()
    val problem = if (name.isEmpty()) null else if (trimmed.isEmpty()) "Give the tag a name" else if (trimmed.length > TAG_NAME_MAX) "Keep it under $TAG_NAME_MAX characters"
        else if (tags.any { it.optString("name").equals(trimmed, true) }) "$trimmed already exists" else null
    fun create() { if (trimmed.isNotEmpty() && problem == null) { app.newTag(trimmed, color); name = "" } }
    SheetFrame("", state, app::dismissSheet) {
        SheetTitle("Tags", "${selectionMeta(state.targets)} · ${tags.count { tagged[it.optString("id")] == n }} on all", mono = true)
        Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Row { Text("Your tags", Modifier.weight(1f), style = PandoraType.callout, color = c.secondary); Text(if (n == 1) "Tap to add or remove" else "Tap to apply to all $n", style = PandoraType.caption, color = c.tertiary) }
            if (tags.isEmpty()) Text("No tags yet. Create one below.", style = PandoraType.caption, color = c.tertiary)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                tags.forEach { tag -> val id = tag.optString("id"); val count = tagged[id] ?: 0
                    TagChip(tag.optString("name"), tagColor(tag.optString("color"), c.accent), count, n) { app.applyTag(id, count < n) }
                }
            }
        }
        TagCreator(name, { name = it }, color, { color = it }, problem, ::create)
        PandoraButton(app::dismissSheet, Modifier.fillMaxWidth()) { Text("Done · ${plural(n, "item")}") }
    }
}
