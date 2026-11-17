package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Rename one item with a locked extension and live checks, or several with a pattern and a preview. */
@Composable internal fun RenameSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val many = state.targets.size > 1
    val first = state.targets.firstOrNull() ?: return
    val ext = if (first.directory || !first.name.contains('.')) "" else first.name.substringAfterLast('.')
    var locked by remember { mutableStateOf(true) }
    var name by remember { mutableStateOf(if (many) "{name}_{n}" else if (ext.isNotEmpty()) first.name.dropLast(ext.length + 1) else first.name) }
    var start by remember { mutableStateOf("1") }
    var find by remember { mutableStateOf("") }
    var replace by remember { mutableStateOf("") }
    val names = state.targets.mapIndexed { index, item ->
        if (many) applyBatchPattern(item, index, BatchPattern(name, start.toIntOrNull() ?: 1, find, replace, locked)) else name + if (locked && ext.isNotEmpty()) ".$ext" else ""
    }
    val siblings = remember(first.path) { File(first.path).parentFile?.list()?.filterNot { it == first.name } ?: emptyList() }
    val check = if (many) NameCheck(names.all(::validName) && names.distinct().size == names.size, true, if (names.distinct().size != names.size) "Two items would get the same name" else "Looks good")
        else if (names[0] == first.name) NameCheck(false, false, "Type a new name") else checkName(names[0], siblings, first.directory)
    fun submit() { if (check.ok && !state.busy) app.rename(names) }
    SheetFrame("", state, app::dismissSheet) {
        SheetTitle(if (many) "Batch rename" else "Rename", selectionMeta(state.targets), mono = true, leading = { if (!many) FileThumbnail(first, Modifier.size(48.dp)) })
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row { Text(if (many) "Pattern" else "Name", Modifier.weight(1f), style = PandoraType.callout, color = c.secondary); if (!many) Text("${names[0].length}/255", style = PandoraType.code, color = c.tertiary) }
            FieldBox(name, { name = it.take(255) }, if (many) "Pattern" else "Name", invalid = check.blocked && !check.ok, onDone = ::submit, autoFocus = true, trailing = if (!many && locked && ext.isNotEmpty()) ({
                Row(Modifier.height(30.dp).background(c.raised, CircleShape).padding(horizontal = 10.dp).semantics(mergeDescendants = true) { contentDescription = "Extension .$ext locked" }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    PandoraIcon("lock", Modifier.size(14.dp), c.secondary, strokeWidth = 2f); Text(".$ext", style = PandoraType.code, color = c.secondary)
                }
            }) else null)
            ValidationHint(check.tone(), check.message)
        }
        if (many) {
            Text("{name} keeps the original name. {n:03} adds a padded number. {date:yyyyMMdd} uses its modified date. {ext} inserts the extension.", style = PandoraType.caption, color = c.tertiary)
            FieldBox(start, { start = it.filter(Char::isDigit) }, "Start numbering at", placeholder = "Start numbering at")
            FieldBox(find, { find = it }, "Find", placeholder = "Find (optional)")
            FieldBox(replace, { replace = it }, "Replace with", placeholder = "Replace with")
            SectionLabel("Preview", inset = false)
            names.take(10).forEachIndexed { i, result -> Text("${state.targets[i].name} → $result", style = PandoraType.code, color = c.secondary, maxLines = 1) }
        }
        if (!many && ext.isNotEmpty() && !locked) {
            val newExt = names[0].substringAfterLast('.', "")
            if (!newExt.equals(ext, true)) ExtensionNote("Extension will change to ${if (newExt.isNotEmpty()) ".$newExt" else "nothing"}", "This file may open in the wrong app, or not at all.", true)
            else ExtensionNote("Extension unlocked", "Edit with care: changing .$ext can make the file unopenable.", false)
        }
        if (ext.isNotEmpty() || many) GroupCard(padded = false, bordered = false) {
            SwitchSetting(if (many) "Keep extensions" else "Keep extension .$ext", "Turn off to edit the extension too", locked, { on -> if (!many) name = if (on) name.removeSuffix(".$ext") else "$name.$ext"; locked = on }, last = true)
        }
        SheetFooterButtons(app::dismissSheet, if (state.busy) "Renaming…" else "Rename", check.ok && !state.busy, ::submit)
    }
}
