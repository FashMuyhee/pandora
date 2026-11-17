package pandora.fashmuyhee.dev.features.actions

import androidx.compose.runtime.*
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import java.io.File

/** A clash found when pasting: the item being pasted and the one already in the folder. */
private data class Clash(val incoming: FileItem, val existing: FileItem)

/**
 * Copy/move destination picker. After a folder is chosen, every name that is already taken
 * there is asked about in turn before anything is queued; nothing is overwritten silently.
 */
@Composable internal fun DestinationSheet(state: ActionState, app: AppViewModel) {
    val clipboard by app.clipboard.collectAsState()
    val clip = clipboard ?: return
    val scope = rememberCoroutineScope()
    var target by remember { mutableStateOf<String?>(null) }
    var clashes by remember { mutableStateOf<List<Clash>>(emptyList()) }
    var choices by remember { mutableStateOf<Map<String, String>>(emptyMap()) }
    val from = File(clip.items.first().path).parent ?: AppServices.files.root
    fun choose(folder: String) = scope.launch {
        val found = withContext(Dispatchers.IO) { clip.items.mapNotNull { item -> File(folder, item.name).takeIf { it.exists() }?.let { Clash(item, fileItem(it, true)) } } }
        if (found.isEmpty()) app.paste(folder, "keep") else { target = folder; clashes = found; choices = emptyMap() }
    }
    val pending = clashes.firstOrNull { it.incoming.path !in choices }
    SheetFrame("", state, app::dismissSheet, scrollable = pending != null) {
        val folder = target
        if (pending != null && folder != null) key(pending.incoming.path) {
            ConflictPrompt(pending.incoming, pending.existing, folder, clashes.count { it.incoming.path !in choices } - 1, clip.move) { choice, rest ->
                val next = choices + (if (rest) clashes.filter { it.incoming.path !in choices }.associate { it.incoming.path to choice } else mapOf(pending.incoming.path to choice))
                choices = next
                if (clashes.all { it.incoming.path in next }) app.paste(folder, "ask", next)
            }
        } else {
            val bytes = clip.items.sumOf { if (it.directory) 0L else it.size }
            FolderPicker(
                "${if (clip.move) "Move" else "Copy"} ${plural(clip.items.size, "item")}", "${if (bytes > 0) "${formatBytes(bytes)} · " else ""}from ${locationLabel(from)}",
                if (clip.move) "Move here" else "Copy here", from, { destinationProblem(clip.items, clip.move, from, it) }, { choose(it) }, onBrowse = app::dismissSheet,
            )
        }
    }
}
