package pandora.fashmuyhee.dev.features.browser

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.features.actions.*
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.ui.*

/** Sort keys and their names in the View options sheet. */
private val SORTS = listOf("name" to "Name", "modified" to "Date modified", "created" to "Date created", "size" to "Size", "kind" to "Type")

/** Labels for the two orders of a sort ("A to Z", "Z to A"). */
private fun orderLabels(sort: String) = when (sort) { "name", "kind" -> listOf("A to Z", "Z to A"); "size" -> listOf("Largest first", "Smallest first"); else -> listOf("Newest first", "Oldest first") }

/**
 * View options: layout, sort, sort-aware order, group by and toggles. Edits stay a draft until
 * Done; dismissing the sheet discards them.
 *
 * @param collection Category and search lists, which group by location and save their own view.
 * @param perFolder This folder has its own view rather than the default.
 * @param onApply Saves the draft; the flag says whether it becomes the default for every folder.
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable internal fun ViewOptionsSheet(options: ViewOptions, collection: Boolean, perFolder: Boolean, title: String, count: Int, onApply: (ViewOptions, Boolean) -> Unit, onDismiss: () -> Unit) {
    var draft by remember { mutableStateOf(options) }
    var onlyHere by remember { mutableStateOf(perFolder) }
    val groups = if (collection) listOf("none" to "None", "source" to "Location", "date" to "Date", "size" to "Size") else listOf("none" to "None", "date" to "Date", "type" to "Type", "size" to "Size")
    SheetFrame("", ActionState(), onDismiss) {
        Column(verticalArrangement = Arrangement.spacedBy(18.dp)) {
            SheetTitle("View options", "$title · ${plural(count, "item")}")
            Option("Layout") { LayoutPicker(draft.layout) { draft = draft.copy(layout = it) } }
            Option("Sort by") { FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { SORTS.forEach { (key, label) -> ChoiceChip(label, draft.sort == key, { draft = draft.copy(sort = key) }) } } }
            Option("Order") { SegmentedControl(orderLabels(draft.sort), if (draft.order == "a") 0 else 1, { draft = draft.copy(order = if (it == 0) "a" else "b") }) }
            Option("Group by") { FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) { groups.forEach { (key, label) -> ChoiceChip(label, draft.group == key, { draft = draft.copy(group = key) }) } } }
            GroupCard(padded = false, bordered = false) {
                if (!collection) SwitchSetting("Folders first", "", draft.foldersFirst, { draft = draft.copy(foldersFirst = it) })
                SwitchSetting("Show hidden files", "Dot files like .nomedia and .thumbnails", draft.showHidden, { draft = draft.copy(showHidden = it) }, last = collection)
                if (!collection) SwitchSetting("Apply to this folder only", if (onlyHere) "Other folders keep your default view" else "Becomes the default for every folder", onlyHere, { onlyHere = it }, last = true)
            }
            PandoraButton({ onApply(draft, !collection && !onlyHere); onDismiss() }, Modifier.fillMaxWidth()) { Text("Done") }
        }
    }
}

/** Labelled block in the View options sheet ("Layout", "Sort by"…). */
@Composable private fun Option(label: String, content: @Composable () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        SectionLabel(label, inset = false)
        content()
    }
}
