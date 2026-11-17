package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Titled block of the analyzer page with an optional note, text link or control on the right.
 *
 * @param action Text link label and its action, such as "See all".
 */
@Composable internal fun AnalyzerSection(title: String, note: String? = null, action: Pair<String, () -> Unit>? = null, accessory: (@Composable () -> Unit)? = null, content: @Composable ColumnScope.() -> Unit) {
    val c = LocalPandoraColors.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, Modifier.semantics { heading() }, style = PandoraType.title)
                if (note != null) Text(note, style = PandoraType.caption, color = c.tertiary)
            }
            if (action != null) Text(action.first, Modifier.clickable(onClick = action.second).semantics { role = Role.Button }, style = PandoraType.callout, color = c.accent)
            accessory?.invoke()
        }
        content()
    }
}
