package pandora.fashmuyhee.dev.features.actions

import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*

/** An action row with its icon, an optional hint on the right, and whether it is destructive. */
private data class SheetAction(val key: String, val label: String, val icon: String, val hint: String? = null, val danger: Boolean = false)

/** Menu of sheet actions in a borderless group; each shows its hint or a chevron, and destructive ones are red. */
@Composable private fun ActionList(actions: List<SheetAction>, onRun: (String) -> Unit) {
    val c = LocalPandoraColors.current
    GroupCard(padded = false, bordered = false) {
        actions.forEachIndexed { i, a ->
            ListRow(a.label, leading = { PandoraIcon(a.icon, color = if (a.danger) c.danger else c.text) }, trailing = { if (a.hint != null) Text(a.hint, style = PandoraType.callout, color = c.tertiary) },
                chevron = a.hint == null, onClick = { onRun(a.key) }, minHeight = 50.dp, last = i == actions.lastIndex, danger = a.danger, label = listOfNotNull(a.label, a.hint).joinToString(", "))
        }
    }
}

/** File actions sheet (thumbnail header, quick actions, action list) and the folder's create/refresh menu. */
@Composable internal fun FileActionsSheet(state: ActionState, app: AppViewModel) {
    val revision by app.settings.revision.collectAsState()
    if (state.sheet == "folderMenu") {
        SheetFrame("Folder actions", state, app::dismissSheet) {
            val local = !state.folder.startsWith("content://")
            ActionList(listOfNotNull(
                if (local) SheetAction("newFolder", "New folder", "newFolder") else null, if (local) SheetAction("newFile", "New text file", "newFile") else null,
                SheetAction("refresh", "Refresh", "refresh"), SheetAction("pin", "Pin folder", "pin"), SheetAction("details", "Details", "info"),
                SheetAction("storage", "Storage settings", "eject", "Drives"),
            )) { key -> when (key) {
                "newFolder", "newFile" -> app.showSheet(key, folder = state.folder)
                "refresh" -> { AppServices.files.changed(); app.dismissSheet() }
                "storage" -> { AppServices.storage.openStorageSettings(); app.dismissSheet() }
                else -> app.action(key)
            } }
        }
        return
    }
    val items = state.targets
    val single = items.size == 1
    val pinned = remember(revision, items) { single && items[0].path in app.settings.pins() }
    val days = remember(revision) { app.settings.number("trash.retentionDays", 30) }
    val useTrash = remember(revision) { app.settings.obj("settings.files").optBoolean("useTrash", true) }
    SheetFrame("", state, app::dismissSheet) {
        ActionsHeader(items)
        QuickActions(listOfNotNull(QuickAction("share", "share", "Share"), QuickAction("copy", "copy", "Copy"), QuickAction("move", "move", "Move"),
            if (single) QuickAction("pin", "pin", if (pinned) "Pinned" else "Pin", pinned) else null), app::action)
        ActionList(listOfNotNull(
            SheetAction("rename", if (single) "Rename" else "Batch rename", "rename"),
            if (single && !items[0].directory) SheetAction("openWith", "Open with", "openWith") else null,
            if (single && items[0].kind == "archive") SheetAction("extract", "Extract", "extract", "zip · 7z · tar") else null,
            SheetAction("compress", "Compress", "archive", "zip · 7z"), SheetAction("tag", "Add tag", "tag"),
            if (items.all { !it.directory }) SheetAction("vault", "Move to Vault", "vault", "Encrypted") else null,
            if (single) SheetAction("details", "Details & checksums", "info") else null,
            if (useTrash) SheetAction("delete", "Move to Trash", "trash", if (days == 0) null else "$days days", danger = true) else SheetAction("delete", "Delete", "trash", "Permanent", danger = true),
        ), app::action)
    }
}
