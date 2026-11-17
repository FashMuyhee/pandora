package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Per-name collision review, shared by native transfers and archive extraction. */
@Composable internal fun ConflictRows(conflicts: List<String>, choices: Map<String, String>, onChoice: (String, String) -> Unit) {
    if (conflicts.isEmpty()) return
    SectionHeading("Names already in this folder")
    conflicts.forEach { key ->
        Text(key.substringAfterLast('/'), style = PandoraType.headline)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("keep" to "Keep both", "skip" to "Skip", "replace" to "Replace").forEach { (value, label) -> ChoiceChip(label, choices[key] == value, { onChoice(key, value) }) }
        }
    }
}
