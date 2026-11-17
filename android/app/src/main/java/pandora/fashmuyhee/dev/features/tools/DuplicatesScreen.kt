package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.browser.kindTitle
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Duplicates: scan on request, review groups of identical files, then free the extra copies through the delete review. */
@Composable internal fun DuplicatesScreen(app: AppViewModel) {
    val c = LocalPandoraColors.current
    val state by DuplicatesRepository.state.collectAsState()
    val entries by AppServices.files.entries.collectAsState()
    val revision by app.settings.revision.collectAsState()
    var kind by remember { mutableStateOf("All") }
    var keep by remember { mutableStateOf<Map<String, String?>>(emptyMap()) }
    val existing = remember(entries) { entries.map { it.path }.toSet() }
    val groups = state.groups.map { it.copy(files = it.files.filter { file -> file.path in existing }) }.filter { it.files.size > 1 }
    val kinds = groups.groupingBy { kindTitle(it.files[0].kind) }.eachCount()
    val shown = groups.filter { kind == "All" || kindTitle(it.files[0].kind) == kind }
    fun kept(digest: String, first: String) = if (keep.containsKey(digest)) keep[digest] else first
    val removals = groups.flatMap { g -> kept(g.digest, g.files[0].path)?.let { k -> g.files.filterNot { it.path == k } } ?: emptyList() }
    val summary = if (state.running) "Scanning…" else if (state.scanned) "${plural(groups.size, "group")} · ${formatBytes(removals.sumOf { it.size })} in extra copies" else "Identical files"
    Box(Modifier.fillMaxSize()) {
        LocationScaffold("Duplicates", summary, { app.navigator.back() }, chips = if (kinds.size > 1) ({
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ChoiceChip("All", kind == "All", { kind = "All" }); kinds.forEach { (label, n) -> ChoiceChip("$label $n", kind == label, { kind = label }) }
            }
        }) else null) {
            item { Column(Modifier.padding(horizontal = 20.dp, vertical = 4.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                when {
                    state.running -> {
                        Text("Checking matches byte for byte…", style = PandoraType.callout)
                        Box(Modifier.fillMaxWidth().height(4.dp).background(c.control, CircleShape)) { Box(Modifier.fillMaxWidth(if (state.total > 0) state.done / state.total.toFloat() else 0f).fillMaxHeight().background(c.accent, CircleShape)) }
                        Row { Text("${formatCount(state.done)} of ${formatCount(state.total)} files", Modifier.weight(1f), style = PandoraType.caption, color = c.tertiary); Text("Cancel", Modifier.clickable { DuplicatesRepository.cancel() }, style = PandoraType.callout, color = c.danger) }
                    }
                    !state.scanned -> {
                        Text("Find identical photos, videos and documents across your storage. Files are compared byte for byte, so only true copies are listed.", style = PandoraType.callout, color = c.secondary)
                        PandoraButton({ DuplicatesRepository.start(entries) }, Modifier.fillMaxWidth()) { Text("Scan for duplicates") }
                    }
                    groups.isEmpty() -> {
                        Text("No duplicates found. Every file is one of a kind.", style = PandoraType.callout, color = c.secondary)
                        PandoraButton({ DuplicatesRepository.start(entries) }, Modifier.fillMaxWidth(), secondary = true) { Text("Scan again") }
                    }
                    else -> Text("Keeping the best copy: the first one found. Tap a copy to keep it instead.", style = PandoraType.caption, color = c.tertiary)
                }
                if (state.error.isNotBlank()) Text(state.error, style = PandoraType.caption, color = c.danger)
            } }
            items(shown, key = { it.digest }) { g -> Box(Modifier.padding(horizontal = 20.dp)) {
                DuplicateGroupCard(g.digest, g.files, kept(g.digest, g.files[0].path), { keep = keep + (g.digest to it) }) {
                    keep = keep + (g.digest to if (kept(g.digest, g.files[0].path) == null) g.files[0].path else null)
                }
            } }
        }
        if (groups.isNotEmpty()) DuplicatesBar(removals.size, removals.sumOf { it.size }, remember(revision) { app.settings.number("trash.retentionDays", 30) }, { app.showSheet("delete", removals) },
            Modifier.align(Alignment.BottomCenter).padding(horizontal = 16.dp, vertical = 24.dp))
    }
}
