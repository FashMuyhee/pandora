package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/**
 * Small grey label above a group ("General", "Sort by"), announced as a heading.
 *
 * @param inset The Settings style: tertiary, indented and spaced from the group below. Sheets pass false.
 */
@Composable internal fun SectionLabel(text: String, modifier: Modifier = Modifier, inset: Boolean = true) {
    val c = LocalPandoraColors.current
    Text(text, (if (inset) modifier.padding(start = 4.dp, end = 4.dp, bottom = 8.dp) else modifier).semantics { heading() },
        style = PandoraType.callout, color = if (inset) c.tertiary else c.secondary)
}
