package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** File-location cleanup review with persistent individual exclusions and the standard header. */
@Composable internal fun CleanReviewScreen(kind: String, app: AppViewModel, model: CleanViewModel) {
    val groups by model.groups.collectAsState()
    val excluded by model.excluded.collectAsState()
    val group = groups.find { it.key == kind }
    LocationScaffold(group?.title ?: "Review files", "${group?.items?.size ?: 0} files · ${formatBytes(group?.items?.sumOf { it.size } ?: 0)}", { app.navigator.back() }) {
        if (group?.items.isNullOrEmpty()) item { StatusMessage("Nothing to review", "No files currently match this cleanup group.", "clean") }
        items(group?.items ?: emptyList(), key = { it.path }) { item -> Box(Modifier.padding(horizontal = 12.dp)) { FileRow(item, item.path !in excluded, true, true, { app.open(item) }, { model.toggleFile(item.path) }, { app.showSheet("actions", listOf(item)) }) } }
        item { TextButton({ if (kind !in model.included.value) model.toggleGroup(kind); app.navigator.back() }, Modifier.fillMaxWidth().padding(20.dp)) { Text("Include reviewed files") } }
    }
}
