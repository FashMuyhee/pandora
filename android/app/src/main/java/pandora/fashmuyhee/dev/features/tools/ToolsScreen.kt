package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Tools hub: analyzer teaser, then every tool as a two-column grid or a grouped list. */
@Composable internal fun ToolsScreen(app: AppViewModel) {
    val c = LocalPandoraColors.current
    val revision by app.settings.revision.collectAsState()
    val layout = remember(revision) { app.settings.string("view.default.tools", "grid") }
    fun go(destination: Destination): () -> Unit = { app.navigator.open(destination) }
    val tools = listOf(
        Tool("Duplicates", "Identical files", "duplicates", go(Destination("duplicates"))), Tool("Large files", "Over 100 MB", "largeFiles", go(Destination("category", "large"))),
        Tool("Apps", "Installed apps", "apps", go(Destination("apps"))), Tool("Wi-Fi transfer", "Share with a browser", "wifi", go(Destination("wifi"))),
        Tool("Vault", "Private files", "vault", go(Destination("vault"))), Tool("Trash", "Recently deleted", "trash", go(Destination("trash"))),
        Tool("Operations", "Copies and moves", "operations", go(Destination("operations"))),
    )
    PageScaffold("Tools", "Space, apps, sharing and privacy", actions = { ViewToggle(layout) { app.settings.put("view.default.tools", it) } }, gap = 18.dp) {
        item { StorageAnalyzerCard(go(Destination("analyzer"))) }
        if (layout == "list") item {
            GroupCard(padded = false) { tools.forEachIndexed { i, tool ->
                ListRow(tool.title, leading = { PandoraIcon(tool.icon, color = c.text) }, chevron = true, onClick = tool.open, minHeight = 55.dp, last = i == tools.lastIndex)
            } }
        } else item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                tools.chunked(2).forEach { row -> Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) { row.forEach { ToolTile(it, Modifier.weight(1f)) } } }
            }
        }
    }
}
