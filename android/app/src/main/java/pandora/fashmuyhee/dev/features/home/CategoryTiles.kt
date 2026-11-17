package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.*

/** "1,204 · 3.2 GB" for a category, or "—" before the first scan. */
private fun subtitle(state: HomeState, name: String) = state.category(name)?.takeIf { state.scanned }?.let { "${formatCount(it.count)} · ${formatBytes(it.bytes)}" } ?: "—"

/** Photos (tall) beside Videos and Documents, each opening every file of its category. */
@Composable internal fun CategoryTiles(state: HomeState, onOpen: (String) -> Unit) {
    Row(Modifier.fillMaxWidth().height(230.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        CategoryTile("Photos", subtitle(state, "photos"), "image", categoryColor("photos"), Modifier.weight(1f).fillMaxHeight(), tall = true, preview = state.category("photos")?.latest) { onOpen("photos") }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            CategoryTile("Videos", subtitle(state, "videos"), "video", categoryColor("videos"), Modifier.fillMaxWidth().weight(1f), preview = state.category("videos")?.latest) { onOpen("videos") }
            CategoryTile("Documents", subtitle(state, "documents"), "document", categoryColor("documents"), Modifier.fillMaxWidth().weight(1f), latest = state.category("documents")?.latest) { onOpen("documents") }
        }
    }
}
