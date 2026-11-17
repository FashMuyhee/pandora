package pandora.fashmuyhee.dev.features.browser

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Above this many crumbs the middle collapses into "…". */
private const val MAX_CRUMBS = 3

/**
 * "Internal / Download / Current" path line above a folder's title; hidden at a volume root.
 *
 * @param onOpen Called with an ancestor's path when its crumb is tapped.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun Breadcrumbs(path: String, onOpen: (String) -> Unit) {
    val c = LocalPandoraColors.current
    val volume = AppServices.storage.getVolumes().filter { path.startsWith(it.path) }.maxByOrNull { it.path.length } ?: return
    if (path == volume.path) return
    val parts = path.removePrefix(volume.path).split('/').filter { it.isNotBlank() }
    var target = volume.path
    val all = listOf((if (volume.isPrimary) "Internal" else volume.label) to volume.path) + parts.dropLast(1).map { part -> target = "$target/$part"; part to target }
    val crumbs = if (all.size > MAX_CRUMBS) listOf(all.first(), "…" to null, all.last()) else all
    FlowRow(Modifier.semantics { contentDescription = "Path" }, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        crumbs.forEach { (label, to) ->
            Text(label, if (to != null) Modifier.clickable { onOpen(to) } else Modifier, style = PandoraType.subhead, color = c.tertiary)
            Text("/", style = PandoraType.subhead, color = c.tertiary)
        }
        Text(File(path).name, style = PandoraType.subhead, color = c.secondary)
    }
}
