package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Single rename with an extension lock, or a batch pattern with a concrete preview. */
@Composable internal fun RenameSheet(state: ActionState, app: AppViewModel) {
    val many = state.targets.size > 1
    val first = state.targets.firstOrNull() ?: return
    val extension = if (first.directory || !first.name.contains('.')) "" else "." + first.name.substringAfterLast('.')
    var locked by remember { mutableStateOf(true) }
    var name by remember { mutableStateOf(if (many) "{name}_{n}" else first.name.removeSuffix(extension)) }
    var start by remember { mutableStateOf("1") }
    var find by remember { mutableStateOf("") }
    var replace by remember { mutableStateOf("") }
    val names = state.targets.mapIndexed { index, item ->
        if (many) applyBatchPattern(item, index, BatchPattern(name, start.toIntOrNull() ?: 1, find, replace, locked))
        else name + if (locked) extension else ""
    }
    SheetFrame(if (many) "Batch rename" else "Rename", state, app::dismissSheet) {
        OutlinedTextField(name, { name = it }, Modifier.fillMaxWidth(), label = { Text(if (many) "Pattern" else "Name") }, singleLine = true)
        if (many) {
            Text("{name} keeps the original name. {n:03} adds a padded number. {date:yyyyMMdd} uses its modified date. {ext} inserts the extension.", style = PandoraType.caption)
            OutlinedTextField(start, { start = it.filter(Char::isDigit) }, label = { Text("Start numbering at") }, singleLine = true)
            OutlinedTextField(find, { find = it }, Modifier.fillMaxWidth(), label = { Text("Find (optional)") }, singleLine = true)
            OutlinedTextField(replace, { replace = it }, Modifier.fillMaxWidth(), label = { Text("Replace with") }, singleLine = true)
        }
        SwitchSetting("Keep extension", "Preserve file types when renaming", locked, { locked = it })
        SectionHeading("Preview")
        names.take(10).forEachIndexed { index, result -> Text("${state.targets[index].name} → $result", style = PandoraType.caption) }
        Button({ app.rename(names) }, Modifier.fillMaxWidth(), enabled = !state.busy && names.all(::validName) && names.distinct().size == names.size) { Text("Rename") }
    }
}
