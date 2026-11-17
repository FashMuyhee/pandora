package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import kotlinx.coroutines.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "photo", "video", "folder" or "file", for the conflict wording. */
internal fun conflictNoun(item: FileItem): String = when (item.kind) { "folder" -> "folder"; "image" -> "photo"; "video" -> "video"; else -> "file" }

/**
 * One name clash during a paste: compare both versions, then Replace (Merge for folders),
 * Keep both or Skip, optionally for every remaining clash.
 *
 * @param remaining Clashes after this one; offers "Apply to the other N".
 * @param onResolve Called with "replace", "keep" or "skip" and whether it applies to the rest.
 */
@Composable internal fun ConflictPrompt(incoming: FileItem, existing: FileItem, folder: String, remaining: Int, move: Boolean, onResolve: (String, Boolean) -> Unit) {
    val c = LocalPandoraColors.current
    var applyAll by remember { mutableStateOf(false) }
    var highlight by remember { mutableStateOf("replace") }
    val directory = incoming.directory
    val newer = incoming.modified > existing.modified
    val destName = File(folder).name
    val both by produceState(incoming.name, folder, incoming.name) { value = withContext(Dispatchers.IO) { availableFile(File(folder), incoming.name, directory).name } }
    val hint = when (highlight) {
        "replace" -> if (directory) "Files from both are merged; same names are replaced." else "${existing.name} exists in $destName. Which one should stay?"
        "skip" -> "The one in $destName stays. This ${conflictNoun(incoming)} won’t be ${if (move) "moved" else "copied"}."
        else -> "Both stay. The new one is saved as $both."
    }
    Column(Modifier.semantics { contentDescription = "File conflict" }, verticalArrangement = Arrangement.spacedBy(16.dp)) {
        SheetTitle("This ${conflictNoun(incoming)} is already here", hint)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            ConflictSide(existing, "In $destName", !newer && existing.modified != incoming.modified, highlight != "replace" || directory, { highlight = "skip" }, Modifier.weight(1f))
            ConflictSide(incoming, if (move) "Moving" else "Copying", newer, highlight != "skip", { highlight = "replace" }, Modifier.weight(1f))
        }
        if (remaining > 0) Row(Modifier.fillMaxWidth().heightIn(min = 44.dp).toggleable(applyAll, role = Role.Checkbox) { applyAll = it },
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(Modifier.size(20.dp).background(if (applyAll) c.accent else Color.Transparent, RoundedCornerShape(4.dp)).border(2.dp, if (applyAll) c.accent else c.tertiary, RoundedCornerShape(4.dp)), contentAlignment = Alignment.Center) {
                if (applyAll) PandoraIcon("check", Modifier.size(13.dp), c.onAccent, strokeWidth = 3f)
            }
            Text("Apply to the other $remaining ${if (remaining == 1) "conflict" else "conflicts"}", style = PandoraType.body.copy(fontSize = 14.sp))
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            PandoraButton({ onResolve("replace", applyAll) }, Modifier.fillMaxWidth()) { Text(if (directory) "Merge folders" else if (newer) "Replace with newer" else "Replace") }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PandoraButton({ onResolve("keep", applyAll) }, Modifier.weight(1f).height(50.dp), secondary = true) { Text("Keep both") }
                PandoraButton({ onResolve("skip", applyAll) }, Modifier.weight(1f).height(50.dp), secondary = true) { Text("Skip") }
            }
        }
    }
}
