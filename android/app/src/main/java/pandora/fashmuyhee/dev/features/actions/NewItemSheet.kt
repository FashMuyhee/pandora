package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "Internal / Download" for where a new item goes. */
internal fun locationLabel(folder: String): String {
    val volume = AppServices.storage.getVolumes().filter { folder.startsWith(it.path) }.maxByOrNull { it.path.length } ?: return File(folder).name
    return (listOf(if (volume.isPrimary) "Internal" else volume.label) + folder.removePrefix(volume.path).split('/').filter { it.isNotBlank() }).joinToString(" / ")
}

/** New folder or new text file, with a kind switch and live name validation; never overwrites. */
@Composable internal fun NewItemSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    var name by remember(state.sheet) { mutableStateOf("") }
    val folder = state.sheet == "newFolder"
    val existing = remember(state.folder) { File(state.folder).list()?.toList() ?: emptyList() }
    // A text file without an extension gets ".txt", as in the original.
    val final = name.trim().let { if (!folder && it.isNotEmpty() && '.' !in it) "$it.txt" else it }
    val check = checkName(final.ifEmpty { name }, existing, folder)
    fun submit() { if (check.ok && !state.busy) app.create(final, folder) }
    SheetFrame("", state, app::dismissSheet) {
        SheetTitle(if (folder) "New folder" else "New file", "In ${locationLabel(state.folder)}")
        SegmentedControl(listOf("Folder", "Text file"), if (folder) 0 else 1, { app.showSheet(if (it == 0) "newFolder" else "newFile", folder = state.folder) })
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("Name", style = PandoraType.callout, color = c.secondary)
            val tile = c.kind(if (folder) "folder" else "doc")
            FieldBox(name, { name = it.take(255) }, "Name", placeholder = if (folder) "Folder name" else "notes.txt", invalid = check.blocked, onDone = ::submit, autoFocus = true,
                leading = { IconWell(if (folder) "folder" else "document", 32.dp, 10.dp, tile.bg, tile.fg, iconSize = 18.dp) },
                trailing = if (name.isNotEmpty()) ({ IconWell("close", 24.dp, 12.dp, c.border, c.text, Modifier.clickable { name = "" }.semantics { contentDescription = "Clear name" }, iconSize = 12.dp, strokeWidth = 2.4f) }) else null)
            NameHint(check, name.length)
        }
        SheetFooterButtons(app::dismissSheet, "Create", check.ok && !state.busy, ::submit)
    }
}
