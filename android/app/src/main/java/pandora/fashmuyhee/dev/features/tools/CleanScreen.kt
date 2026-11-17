package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Row nouns and copy per group, as in the original Clean artboard. */
private val nouns = mapOf("large" to "file", "oldDownloads" to "file", "installedApks" to "app", "screenshots" to "screenshot", "thumbnails" to "thumbnail")

/** Subtitle of a group row, such as "18 files over 100 MB". */
private fun subtitle(group: CleanGroup?, key: String): String {
    if (group == null) return "Looking…"
    if (group.items.isEmpty()) return "Nothing to clean"
    val n = plural(group.items.size, nouns.getValue(key))
    return when (key) { "large" -> "$n over 100 MB"; "oldDownloads" -> "$n untouched for 90 days"; "installedApks" -> "$n already installed"; "screenshots" -> "$n older than 30 days"; else -> "$n, made again when needed" }
}

/** Clean tab: figure, duplicates, file groups and one Clean button that goes through the delete review. */
@Composable internal fun CleanScreen(app: AppViewModel, model: CleanViewModel) {
    val c = LocalPandoraColors.current
    val groups by model.groups.collectAsState()
    val included by model.included.collectAsState()
    val excluded by model.excluded.collectAsState()
    val duplicates by DuplicatesRepository.state.collectAsState()
    val selected = remember(groups, included, excluded) { model.selected() }
    val bytes = selected.sumOf { it.size }
    fun size(key: String) = groups.find { it.key == key }?.items?.sumOf { it.size } ?: 0L
    PageScaffold("", gap = 18.dp) {
        item { CleanSummary(bytes, remember(groups, included) { model.bar() }) }
        item { DuplicatesCard(duplicates, size("duplicates"), "duplicates" in included, { model.toggleGroup("duplicates") }, model::scan) { app.navigator.open(Destination("duplicates")) } }
        item { GroupCard(padded = false) {
            val keys = listOf("large", "oldDownloads", "installedApks", "screenshots", "thumbnails")
            keys.forEachIndexed { i, key ->
                val group = groups.find { it.key == key }
                CleanGroupRow(group?.title ?: key, subtitle(group, key), group?.icon ?: "file", size(key), key in included, { model.toggleGroup(key) },
                    { app.navigator.open(Destination("cleanReview", key)) }, last = i == keys.lastIndex)
            }
        } }
        item {
            PandoraButton({ app.showSheet("delete", selected) }, Modifier.fillMaxWidth(), enabled = selected.isNotEmpty(), secondary = selected.isEmpty()) {
                Text(if (bytes > 0) "Clean ${formatBytes(bytes)}" else "Nothing to clean", style = PandoraType.body.copy(fontSize = 16.sp, fontWeight = FontWeight.SemiBold), color = if (bytes > 0) c.onAccent else c.tertiary)
            }
        }
    }
}
