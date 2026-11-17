package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** Reviews selected deletions and makes permanent deletion an explicit, destructive choice. */
@Composable internal fun DeleteSheet(state: ActionState, app: AppViewModel) {
    var permanent by remember { mutableStateOf(!app.settings.obj("settings.files").optBoolean("useTrash", true)) }
    SheetFrame(if (permanent) "Delete permanently?" else "Move to Trash?", state, app::dismissSheet) {
        Text("${state.targets.size} selected · ${formatBytes(state.targets.sumOf { it.size })}", style = PandoraType.body)
        state.targets.take(5).forEach { Text(it.name, style = PandoraType.caption) }
        Text(if (permanent) "These files cannot be restored." else "Files stay in Trash until its retention period ends. You can restore them before then.", style = PandoraType.body, color = LocalPandoraColors.current.secondary)
        SwitchSetting("Delete permanently", "Skip Trash. This cannot be undone.", permanent, { permanent = it })
        Button({ app.delete(state.targets, permanent) }, Modifier.fillMaxWidth(), enabled = !state.busy, colors = ButtonDefaults.buttonColors(containerColor = LocalPandoraColors.current.danger, contentColor = LocalPandoraColors.current.ground)) { Text(if (permanent) "Delete permanently" else "Move to Trash") }
    }
}
