package pandora.fashmuyhee.dev.features.archives

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Floating archive toolbar: "Extract all", and "Extract selected" with the selection's size.
 * @param bytes Uncompressed size of the selected entries.
 */
@Composable internal fun ArchiveExtractBar(count: Int, bytes: Long, onExtractAll: () -> Unit, onExtractSelected: () -> Unit, modifier: Modifier = Modifier) {
    val c = LocalPandoraColors.current
    Surface(modifier.padding(horizontal = 16.dp).padding(bottom = 24.dp).semantics { contentDescription = "Extract" }, shape = RoundedCornerShape(28.dp), color = c.sheet, border = BorderStroke(1.dp, c.border)) {
        Row(Modifier.padding(8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            PandoraButton(onExtractAll, Modifier.weight(1f).heightIn(min = 52.dp), secondary = true) {
                PandoraIcon("download", Modifier.size(18.dp), c.text); Spacer(Modifier.width(8.dp)); Text("Extract all")
            }
            PandoraButton(onExtractSelected, Modifier.weight(1.4f).heightIn(min = 52.dp), enabled = count > 0) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("Extract selected")
                    Text(if (count == 0) "Nothing selected" else "${plural(count, "item")} · ${formatBytes(bytes)}", style = PandoraType.micro)
                }
            }
        }
    }
}
