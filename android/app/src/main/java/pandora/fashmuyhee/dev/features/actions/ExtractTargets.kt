package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * "Extract to" radio list: here, a new folder, or a folder chosen in the picker.
 *
 * @param target "here", "newFolder" or "chosen".
 * @param onChoose Opens the destination picker.
 */
@Composable internal fun ExtractTargets(target: String, here: String, newFolderName: String, chosen: String?, onTarget: (String) -> Unit, onChoose: () -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Text("Extract to", style = PandoraType.callout, color = LocalPandoraColors.current.secondary)
        GroupCard(Modifier.selectableGroup(), padded = false, bordered = false) {
            RadioRow("Here", "${locationLabel(here)} /", target == "here", { onTarget("here") })
            RadioRow("New folder", "${locationLabel(here)} / $newFolderName /", target == "newFolder", { onTarget("newFolder") })
            RadioRow(if (chosen != null) "Chosen folder" else "Choose folder…", chosen?.let { "${locationLabel(it)} /" } ?: "Browse your folders", target == "chosen", onChoose, chevron = true, last = true)
        }
    }
}
