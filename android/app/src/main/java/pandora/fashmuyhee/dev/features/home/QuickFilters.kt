package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.formatCount
import pandora.fashmuyhee.dev.ui.LocalPandoraColors

/**
 * Quick chips under the category tiles: Downloads opens its folder, the others list their category.
 *
 * @param onFolder Opens a folder under internal storage by name. @param onCategory Lists a category.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun QuickFilters(state: HomeState, onFolder: (String) -> Unit, onCategory: (String) -> Unit) {
    val c = LocalPandoraColors.current
    fun count(name: String) = state.category(name)?.takeIf { state.scanned }?.let { formatCount(it.count) }
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        QuickChip("Downloads", "download", c.accent, null) { onFolder("Download") }
        QuickChip("Audio", "audio", categoryColor("audio"), count("audio")) { onCategory("audio") }
        QuickChip("APKs", "apk", categoryColor("apps"), count("apps")) { onCategory("apps") }
        QuickChip("Archives", "archive", categoryColor("archives"), count("archives")) { onCategory("archives") }
    }
}
