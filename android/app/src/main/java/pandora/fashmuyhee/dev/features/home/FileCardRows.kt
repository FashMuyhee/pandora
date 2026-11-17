package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.ui.*

/** Cards per row, as in the original Recent row. */
private const val PER_ROW = 3

/**
 * Titled section of preview cards in rows of three (Recent, Favourites). Short last rows keep the
 * same card width.
 *
 * @param empty Hint shown while there are no files; without one the section hides when empty.
 */
@Composable internal fun FileCardRows(title: String, files: List<FileItem>, onOpen: (FileItem) -> Unit, onViewAll: () -> Unit, empty: String? = null) {
    if (files.isEmpty() && empty == null) return
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        if (files.isEmpty()) SectionHeading(title) else SectionHeading(title, "View all", onViewAll)
        if (files.isEmpty() && empty != null) Text(empty, style = PandoraType.caption, color = LocalPandoraColors.current.tertiary)
        files.chunked(PER_ROW).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                row.forEach { item -> RecentFileCard(item, Modifier.weight(1f)) { onOpen(item) } }
                repeat(PER_ROW - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}
