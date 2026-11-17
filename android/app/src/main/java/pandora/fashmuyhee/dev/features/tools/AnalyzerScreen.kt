package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.home.categoryColor
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Existing storage breakdown, largest folders/files and interactive native analyzer maps. */
@Composable internal fun AnalyzerScreen(app: AppViewModel, model: AnalyzerViewModel = viewModel()) {
    val state by model.state.collectAsState()
    val scanning by AppServices.files.scanning.collectAsState()
    val revision by app.settings.revision.collectAsState()
    val mode = remember(revision) { app.settings.string("view.analyzer", "treemap") }
    var selected by remember(state.path) { mutableStateOf<UsageNode?>(null) }
    LocationScaffold("Storage analyzer", "${formatBytes(state.total)} indexed", { if (state.path != AppServices.files.root) model.parent() else app.navigator.back() }, actions = { RoundAction("refresh", "Rescan storage", { AppServices.files.changed() }) }, chips = {
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { ChoiceChip("Treemap", mode == "treemap", { app.settings.put("view.analyzer", "treemap") }); ChoiceChip("Sunburst", mode != "treemap", { app.settings.put("view.analyzer", "sunburst") }) }
    }) {
        if (scanning) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
        item { Column(Modifier.padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(state.path, style = PandoraType.caption, color = LocalPandoraColors.current.secondary)
            if (state.nodes.isEmpty()) StatusMessage("No indexed files", "Rescan after allowing file access to see the breakdown.", "analyzer") else AnalyzerMap(state.nodes, mode, selected?.path) { selected = it }
            selected?.let { node -> GroupCard {
                SectionHeading(node.name)
                Text(formatBytes(node.size), style = PandoraType.body)
                Row { TextButton({ if (node.directory) model.path.value = node.path else app.open(fileItem(java.io.File(node.path))) }) { Text("Open") }; TextButton({ app.navigator.open(Destination("folder", if (node.directory) node.path else java.io.File(node.path).parent ?: AppServices.files.root)) }) { Text("Show in Files") } }
            } }
        } }
        item { Column(Modifier.padding(horizontal = 20.dp)) {
            SectionHeading("By type")
            state.categories.entries.sortedByDescending { it.value }.forEach { (kind, bytes) -> ActionRow(kind.replaceFirstChar { it.uppercase() }, formatBytes(bytes), if (kind == "photos") "image" else if (kind == "videos") "video" else if (kind == "documents") "doc" else if (kind == "apps") "apk" else if (kind == "archives") "archive" else kind, { app.navigator.open(Destination("category", kind)) }) }
            SectionHeading("Biggest folders")
            state.nodes.filter { it.directory }.take(10).forEach { node -> ActionRow(node.name, formatBytes(node.size), "folder", { model.path.value = node.path }) }
            SectionHeading("Biggest files")
            state.biggest.forEach { item -> FileRow(item, showLocation = true, onClick = { app.open(item) }, onSelect = { app.select(item) }, onMore = { app.showSheet("actions", listOf(item)) }) }
        } }
    }
}
