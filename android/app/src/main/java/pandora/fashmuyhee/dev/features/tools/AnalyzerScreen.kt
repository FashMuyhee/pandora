package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.unit.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.home.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** "What's using space" rows in the original order and wording. */
private val typeRows = listOf("videos" to "Videos", "photos" to "Photos", "audio" to "Audio", "apps" to "APKs", "documents" to "Documents", "archives" to "Archives", "other" to "Other files")

/** Storage analyzer: space by type, the folders and files where it sits, and a map of a folder level. */
@Composable internal fun AnalyzerScreen(app: AppViewModel, model: AnalyzerViewModel = viewModel(), home: HomeViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val state by model.state.collectAsState()
    val summary by home.state.collectAsState()
    val scanning by AppServices.files.scanning.collectAsState()
    val scannedAt by AppServices.files.scannedAt.collectAsState()
    val revision by app.settings.revision.collectAsState()
    val mode = remember(revision) { app.settings.string("view.analyzer", "treemap") }
    var selected by remember(state.path) { mutableStateOf<UsageNode?>(null) }
    val primary = summary.volumes.firstOrNull { it.isPrimary }
    val total = primary?.totalBytes ?: 0.0
    val free = primary?.freeBytes ?: 0.0
    val used = (total - free).coerceAtLeast(0.0)
    val (figure, unit) = splitBytes(used)
    val root = AppServices.files.root
    val status = if (scanning && !summary.scanned) "Scanning…" else "Scanned ${scannedAt?.let(::timeAgo) ?: "earlier"} · ${formatCount(state.files)} files"
    val rows = typeRows.mapNotNull { (key, label) -> state.byType[key]?.takeIf { it.first > 0 }?.let { Triple(key, label, it) } }.sortedByDescending { it.third.first }
    val system = (used.toLong() - state.byType.values.sumOf { it.first }).coerceAtLeast(0)
    val levelName = if (state.path == root) "Internal" else File(state.path).name
    PageScaffold("Analyzer", onBack = { if (state.path != root) model.parent() else app.navigator.back() }, note = status, actions = {
        if (scanning) CircularProgressIndicator(Modifier.size(24.dp), strokeWidth = 2.dp, color = c.secondary) else RoundAction("refresh", "Rescan", { AppServices.files.changed() })
    }) {
        item { Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(figure, Modifier.alignByBaseline(), style = PandoraType.display)
                Text("$unit used of ${formatBytes(total)} · ${formatBytes(free)} free", Modifier.alignByBaseline(), style = PandoraType.body, color = c.secondary)
            }
            val segments = buildSegments(summary, used)
            StorageBar(segments, free, total)
            if (summary.scanned) StorageLegend(segments)
        } }
        item { AnalyzerSection("What's using space", "Tap a type to see its files") { GroupCard(padded = false) {
            val max = (rows.maxOfOrNull { it.third.first } ?: 1L).coerceAtLeast(system).toFloat()
            rows.forEachIndexed { i, (key, label, totals) ->
                SizeRow({ StatusDot(categoryColor(key), 10.dp) }, label, "${formatCount(totals.second)} files", totals.first, totals.first / max, categoryColor(key), { app.navigator.open(Destination("category", key)) }, last = i == rows.lastIndex && system == 0L)
            }
            if (system > 0) SizeRow({ StatusDot(c.tertiary, 10.dp) }, "Apps, app data & system", "Not visible to file managers", system, system / max, c.tertiary, null, last = true)
        } } }
        item { AnalyzerSection("Biggest folders", "Where the space actually sits") { GroupCard(padded = false) {
            val max = (state.folders.firstOrNull()?.bytes ?: 1L).toFloat()
            state.folders.forEachIndexed { i, folder ->
                val media = folder.path.contains("/Android/media/")
                SizeRow({ PandoraIcon("folder", Modifier.size(22.dp), c.folder) }, File(folder.path).name, "${if (media) "App media" else File(folder.path).parent?.removePrefix(root)?.trimStart('/')?.ifBlank { "Internal" } ?: ""} · ${formatCount(folder.files)} files",
                    folder.bytes, folder.bytes / max, c.folder, { app.navigator.open(Destination("folder", folder.path)) }, last = i == state.folders.lastIndex)
            }
        } } }
        item { AnalyzerSection("Biggest files", action = "See all" to { app.navigator.open(Destination("category", "large")) }) { GroupCard(padded = false) {
            val max = (state.biggest.firstOrNull()?.size ?: 1L).toFloat()
            state.biggest.forEachIndexed { i, file ->
                val tone = c.kind(file.kind)
                SizeRow({ PandoraIcon(if (file.kind == "other") "file" else file.kind, Modifier.size(22.dp), tone.fg) }, file.name, File(file.path).parent?.removePrefix(root)?.trimStart('/')?.ifBlank { "Internal" } ?: "",
                    file.size, file.size / max, tone.fg, { app.open(file) }, last = i == state.biggest.lastIndex)
            }
        } } }
        item { AnalyzerSection("Map", "$levelName, one level", accessory = { MapViewToggle(mode) { app.settings.put("view.analyzer", it) } }) {
            if (state.nodes.isEmpty()) StatusMessage("No indexed files", "Rescan after allowing file access to see the map.", "analyzer")
            else AnalyzerMap(state.nodes, mode, selected?.path) { selected = it }
            selected?.let { node -> AnalyzerSelection(node, state.total, levelName, { model.path.value = node.path }) {
                app.navigator.open(Destination("folder", File(node.path).parent ?: root))
            } }
        } }
    }
}
