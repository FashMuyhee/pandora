package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*

/** Contextual file actions and the folder's create/select/refresh menu, matching existing scope. */
@Composable internal fun FileActionsSheet(state: ActionState, app: AppViewModel) {
    SheetFrame(if (state.sheet == "folderMenu") "Folder actions" else if (state.targets.size == 1) state.targets[0].name else "${state.targets.size} selected", state, app::dismissSheet) {
        if (state.sheet == "folderMenu") {
            if (!state.folder.startsWith("content://")) {
                ActionRow("New folder", icon = "folder", onClick = { app.showSheet("newFolder", folder = state.folder) })
                ActionRow("New file", icon = "file", onClick = { app.showSheet("newFile", folder = state.folder) })
            }
            ActionRow("Refresh", icon = "refresh", onClick = { AppServices.files.changed(); app.dismissSheet() })
            ActionRow("Pin folder", icon = "pin", onClick = { app.action("pin") })
            ActionRow("Details", icon = "info", onClick = { app.action("details") })
            ActionRow("Storage settings", "Manage mounted drives", "eject", { AppServices.storage.openStorageSettings(); app.dismissSheet() })
        } else {
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly) {
                listOf("share" to "Share", "copy" to "Copy", "move" to "Move", "pin" to "Pin").forEach { (key, label) ->
                    Column { RoundAction(key, label, { app.action(key) }); Text(label, style = PandoraType.caption, modifier = Modifier.padding(top = 6.dp)) }
                }
            }
            HorizontalDivider(color = LocalPandoraColors.current.separator)
            ActionRow(if (state.targets.size > 1) "Batch rename" else "Rename", icon = "rename", onClick = { app.action("rename") })
            if (state.targets.size == 1 && !state.targets[0].directory) ActionRow("Open with", icon = "openWith", onClick = { app.action("openWith") })
            if (state.targets.size == 1 && state.targets[0].kind == "archive") ActionRow("Extract", "ZIP · 7z · tar", "archive", { app.action("extract") })
            ActionRow("Compress", "ZIP · 7z · TAR.GZ", "archive", { app.action("compress") })
            ActionRow("Add tag", icon = "tag", onClick = { app.action("tag") })
            if (state.targets.all { !it.directory }) ActionRow("Move to Vault", "Encrypted private storage", "vault", { app.action("vault") })
            ActionRow("Details & checksums", icon = "info", onClick = { app.action("details") })
            ActionRow("Delete", icon = "trash", onClick = { app.action("delete") }, danger = true)
        }
    }
}
