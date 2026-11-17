package pandora.fashmuyhee.dev.features.actions

import pandora.fashmuyhee.dev.files.FileItem

/**
 * Selection and sheet state shared by native file-list screens.
 * @property entries Paths inside an archive picked in the archive browser, for the Extract sheet.
 */
internal data class ActionState(val sheet: String = "", val targets: List<FileItem> = emptyList(), val folder: String = "", val busy: Boolean = false, val error: String = "", val task: String = "", val entries: Set<String> = emptySet())
/** Items waiting for a copy or move destination. */
internal data class FileClipboard(val items: List<FileItem>, val move: Boolean)
/** Transient feedback, optionally paired with a real Undo action. */
internal data class Notice(val message: String, val undo: Boolean = false)
