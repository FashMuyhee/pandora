package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Choices for one clashing name, in the original order, with the values the extractor understands. */
private val CLASH_CHOICES = listOf("skip" to "Skip", "replace" to "Replace", "keep" to "Both")

/**
 * Extract with "Ask": each name already at the destination with Skip / Replace / Both.
 *
 * @param choices Choice per name; names without one keep both.
 */
@Composable internal fun ClashChoices(names: List<String>, choices: Map<String, String>, onChoose: (String, String) -> Unit) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).border(1.dp, c.border, RoundedCornerShape(16.dp))) {
        names.forEachIndexed { index, name ->
            Column(Modifier.padding(horizontal = 12.dp, vertical = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text(name, style = PandoraType.callout, maxLines = 1, overflow = TextOverflow.Ellipsis)
                SegmentedControl(CLASH_CHOICES.map { it.second }, CLASH_CHOICES.indexOfFirst { it.first == (choices[name] ?: "keep") }, { onChoose(name, CLASH_CHOICES[it].first) })
            }
            if (index < names.lastIndex) HorizontalDivider(thickness = 1.dp, color = c.separator)
        }
    }
}
