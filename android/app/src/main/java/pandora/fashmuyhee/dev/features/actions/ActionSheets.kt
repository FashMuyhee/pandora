package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.Composable
import pandora.fashmuyhee.dev.AppViewModel

/** Dispatches existing file actions to focused native sheet components. */
@Composable internal fun ActionSheets(state: ActionState, app: AppViewModel) {
    when (state.sheet) {
        "actions", "folderMenu" -> FileActionsSheet(state, app)
        "newFolder", "newFile" -> NewItemSheet(state, app)
        "rename" -> RenameSheet(state, app)
        "delete" -> DeleteSheet(state, app)
        "destination" -> DestinationSheet(state, app)
        "details" -> DetailsSheet(state, app)
        "tag" -> TagsSheet(state, app)
        "compress" -> CompressSheet(state, app)
        "extract" -> ExtractSheet(state, app)
        "task" -> TaskProgressSheet(state, app)
    }
}
