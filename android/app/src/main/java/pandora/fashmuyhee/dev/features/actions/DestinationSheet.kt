package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Folder picker for existing copy/move operations, with explicit name-collision choices. */
@Composable internal fun DestinationSheet(state: ActionState, app: AppViewModel) {
    var folder by remember { mutableStateOf(state.folder.ifBlank { AppServices.files.root }) }
    var policy by remember { mutableStateOf("ask") }
    val clipboard by app.clipboard.collectAsState()
    var choices by remember(folder) { mutableStateOf<Map<String, String>>(emptyMap()) }
    val conflicts by produceState<List<String>>(emptyList(), folder, state.targets) {
        value = withContext(Dispatchers.IO) { state.targets.filter { File(folder, it.name).exists() }.map { it.path } }
    }
    val listing by produceState<Result<List<FileItem>>?>(null, folder) {
        value = null
        value = runCatching { withContext(Dispatchers.IO) { AppServices.files.list(folder).filter { it.directory }.sortedBy { it.name.lowercase() } } }
    }
    SheetFrame("Choose destination", state, app::dismissSheet) {
        Text(folder, style = PandoraType.caption)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            AppServices.storage.getVolumes().forEach { volume -> ChoiceChip(volume.label, folder == volume.path, { folder = volume.path }) }
        }
        if (folder != AppServices.files.root) ActionRow("Parent folder", icon = "back", onClick = { folder = File(folder).parent ?: AppServices.files.root })
        if (listing == null) CircularProgressIndicator()
        listing?.exceptionOrNull()?.let { Text(it.message ?: "Couldn't read folders", color = LocalPandoraColors.current.danger) }
        listing?.getOrNull()?.forEach { item -> ActionRow(item.name, icon = "folder", onClick = { folder = item.path }) }
        Text("If a name is already used", style = PandoraType.headline)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("ask" to "Ask", "keep" to "Keep both", "skip" to "Skip", "replace" to "Replace").forEach { (key, label) -> ChoiceChip(label, policy == key, { policy = key }) }
        }
        if (policy == "ask") ConflictRows(conflicts, choices) { key, value -> choices = choices + (key to value) }
        Button({ app.paste(folder, policy, choices) }, Modifier.fillMaxWidth(), enabled = !state.busy && listing?.isSuccess == true && (policy != "ask" || conflicts.all { it in choices })) { Text(if (clipboard?.move == true) "Move here" else "Copy here") }
    }
}
