package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*

/**
 * Destination picker body: recent folders, volume cards and a lazily loaded folder tree, with
 * a fixed footer naming the target. Shared by copy/move and "Extract to".
 *
 * @param start Folder to open the tree on (where the items came from); the primary volume if null.
 * @param problem Why a folder can't be used, or null when it can.
 * @param onBrowse Keeps the items on the clipboard to paste while browsing; hidden when null.
 */
@Composable internal fun FolderPicker(title: String, subtitle: String, confirm: String, start: String?, problem: (String) -> String?, onConfirm: (String) -> Unit, onBrowse: (() -> Unit)? = null) {
    val c = LocalPandoraColors.current
    val scope = rememberCoroutineScope()
    val tree = remember { FolderTreeState(scope) }
    val list = rememberLazyListState()
    val volumes = remember { AppServices.storage.getVolumes().toList() }
    val recents = remember { AppServices.settings.array("transfer.recentDestinations").let { a -> (0 until a.length()).map { a.optString(it) } }.filter { java.io.File(it).isDirectory } }
    fun volumeOf(path: String) = volumes.filter { path == it.path || path.startsWith(it.path + "/") }.maxByOrNull { it.path.length }
    LaunchedEffect(Unit) {
        val volume = start?.let(::volumeOf) ?: volumes.firstOrNull { it.isPrimary } ?: volumes.firstOrNull() ?: return@LaunchedEffect
        if (start != null && start != volume.path) tree.openTo(volume.path, start) else tree.showVolume(volume.path)
    }
    val rows = tree.rows
    LaunchedEffect(tree.reveal, rows) {
        val index = rows.indexOfFirst { it.path == tree.selected }
        // Three items (recents, volumes, heading) precede the rows; leave a few parents visible.
        if (tree.reveal && index >= 0) { list.animateScrollToItem(3 + (index - 3).coerceAtLeast(0)); tree.reveal = false }
    }
    val dest = tree.selected
    val issue = dest?.let(problem)
    Column(Modifier.fillMaxWidth().fillMaxHeight(.88f), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        SheetTitle(title, subtitle, mono = true)
        LazyColumn(Modifier.weight(1f), list, verticalArrangement = Arrangement.spacedBy(2.dp)) {
            item { Box(Modifier.padding(bottom = 12.dp)) { RecentDestinations(recents, dest) { f -> volumeOf(f)?.let { tree.openTo(it.path, f) } } } }
            item { Box(Modifier.padding(bottom = 12.dp)) { VolumeCards(volumes, tree.root, tree::showVolume) } }
            item {
                Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                    Text("Folders", Modifier.weight(1f), style = PandoraType.callout.copy(fontWeight = FontWeight.SemiBold), color = c.secondary)
                    Row(Modifier.height(36.dp).clip(CircleShape).clickable(role = Role.Button, onClick = tree::createFolder).padding(horizontal = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        PandoraIcon("newFolder", Modifier.size(16.dp), c.accent)
                        Text("New folder", style = PandoraType.callout.copy(fontWeight = FontWeight.Medium), color = c.accent)
                    }
                }
            }
            items(rows, key = { it.path }) { row -> FolderTreeRow(row, row.path == dest, tree::toggle) { tree.selected = it } }
            tree.error?.let { message -> item { Text(message, style = PandoraType.caption, color = c.danger) } }
        }
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            HorizontalDivider(thickness = 1.dp, color = c.separator)
            Text(issue ?: dest?.let { "Into ${locationLabel(it)}" } ?: "Choose a folder", Modifier.padding(top = 4.dp), style = PandoraType.caption, color = if (issue != null) c.danger else c.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
            PandoraButton({ dest?.let(onConfirm) }, Modifier.fillMaxWidth(), enabled = dest != null && issue == null) { Text(confirm) }
            if (onBrowse != null) Box(Modifier.fillMaxWidth().height(40.dp).clip(CircleShape).clickable(role = Role.Button, onClick = onBrowse), contentAlignment = Alignment.Center) {
                Text("Browse to a folder instead", style = PandoraType.callout.copy(fontWeight = FontWeight.Medium), color = c.accent)
            }
        }
    }
}
