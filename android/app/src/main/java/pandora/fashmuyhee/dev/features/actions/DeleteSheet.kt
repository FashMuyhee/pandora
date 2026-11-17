package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.text.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Nouns per file kind for "2 photos and 1 video". */
private val nouns = mapOf("folder" to "folder", "image" to "photo", "video" to "video", "audio" to "audio file", "apk" to "app", "archive" to "archive", "pdf" to "document", "doc" to "document", "sheet" to "document")

/** "a", "a and b", "a, b and c". */
private fun sentence(parts: List<String>) = if (parts.size <= 1) parts.firstOrNull() ?: "" else parts.dropLast(1).joinToString(", ") + " and " + parts.last()

/** Delete review: what is going and how, Move to Trash (the default, undoable) or Delete permanently. */
@Composable internal fun DeleteSheet(state: ActionState, app: AppViewModel) {
    val c = LocalPandoraColors.current
    val items = state.targets
    val days = remember { app.settings.number("trash.retentionDays", 30) }
    var permanent by remember { mutableStateOf(!app.settings.obj("settings.files").optBoolean("useTrash", true)) }
    val bytes = items.sumOf { it.size }
    val mix = items.groupingBy { nouns[it.kind] ?: "file" }.eachCount().map { (noun, n) -> plural(n, noun) }
    val from = File(items.firstOrNull()?.path ?: "").parentFile?.name ?: "this folder"
    val separator = c.separator
    SheetFrame("", state, app::dismissSheet) {
        SheetTitle("Delete ${if (items.size == 1) items[0].name else plural(items.size, "item")}?", "${sentence(mix)} from $from")
        GroupCard(padded = false, bordered = false) { Column(Modifier.padding(horizontal = 14.dp, vertical = 4.dp)) {
            val shown = items.take(3)
            shown.forEachIndexed { i, item ->
                Row(Modifier.fillMaxWidth().height(52.dp).drawBehind { if (i < shown.lastIndex || items.size > 3) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) },
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    FileThumbnail(item, Modifier.size(38.dp)); Text(item.name, Modifier.weight(1f), style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (!item.directory) Text(formatBytes(item.size), style = PandoraType.code, color = c.secondary)
                }
            }
            if (items.size > 3) Text("+ ${items.size - 3} more", Modifier.padding(vertical = 10.dp), style = PandoraType.caption, color = c.tertiary)
        } }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(buildAnnotatedString { append("How to delete"); if (bytes > 0) withStyle(SpanStyle(fontFamily = PandoraType.mono, color = c.text)) { append(" · ${formatBytes(bytes)}") } }, style = PandoraType.callout, color = c.secondary)
            DeleteModeOption("Move to Trash", if (days == 0) "Restore any time until you empty Trash" else "Restore any time in the next $days days", "trash", !permanent, { permanent = false }, isDefault = true)
            DeleteModeOption("Delete permanently", "${if (bytes > 0) "Frees ${formatBytes(bytes)} now · " else ""}can't be undone", "warn", permanent, { permanent = true }, danger = true)
        }
        SheetFooterButtons(app::dismissSheet, if (state.busy) (if (permanent) "Deleting…" else "Moving…") else if (permanent) "Delete forever" else "Move to Trash", !state.busy, { app.delete(items, permanent) }, danger = permanent)
    }
}
