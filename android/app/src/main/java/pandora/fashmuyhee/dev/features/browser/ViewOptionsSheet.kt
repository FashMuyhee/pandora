package pandora.fashmuyhee.dev.features.browser

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Existing layout, order, grouping and visibility options, saved per location or as the default. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun ViewOptionsSheet(options: ViewOptions, collection: Boolean, onChange: (ViewOptions, Boolean) -> Unit, onDismiss: () -> Unit) {
    ModalBottomSheet(onDismiss, containerColor = LocalPandoraColors.current.surface) {
        Column(Modifier.fillMaxWidth().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            SectionHeading("View options", "Done", onDismiss)
            Text("Layout", style = PandoraType.headline)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { listOf("list", "grid", "gallery").forEach { ChoiceChip(it.replaceFirstChar { char -> char.uppercase() }, options.layout == it, { onChange(options.copy(layout = it), false) }) } }
            Text("Sort by", style = PandoraType.headline)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { listOf("name", "modified", "created", "size", "kind").forEach { value -> ChoiceChip(when (value) { "modified" -> "Date modified"; "created" -> "Date created"; "kind" -> "Type"; else -> value.replaceFirstChar { it.uppercase() } }, options.sort == value, { onChange(options.copy(sort = value), false) }) } }
            val labels = if (options.sort in setOf("name", "kind")) listOf("A to Z", "Z to A") else if (options.sort == "size") listOf("Largest first", "Smallest first") else listOf("Newest first", "Oldest first")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) { labels.forEachIndexed { index, label -> ChoiceChip(label, options.order == if (index == 0) "a" else "b", { onChange(options.copy(order = if (index == 0) "a" else "b"), false) }) } }
            Text("Group by", style = PandoraType.headline)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { (if (collection) listOf("none", "source", "date", "size") else listOf("none", "date", "type", "size")).forEach { value -> ChoiceChip(if (value == "source") "Location" else value.replaceFirstChar { it.uppercase() }, options.group == value, { onChange(options.copy(group = value), false) }) } }
            if (!collection) SwitchSetting("Folders first", "Keep folders above files", options.foldersFirst, { onChange(options.copy(foldersFirst = it), false) })
            SwitchSetting("Show hidden files", "Names beginning with a dot", options.showHidden, { onChange(options.copy(showHidden = it), false) })
            if (!collection) OutlinedButton({ onChange(options, true); onDismiss() }, Modifier.fillMaxWidth()) { Text("Use as default for folders") }
        }
    }
}
