package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.unit.dp

/**
 * A grouped row with a title, optional note and a segmented choice under them.
 *
 * @param selected Index of the chosen label.
 * @param disabled Faded and not pressable, for example while its switch is off.
 */
@Composable internal fun SegmentSetting(title: String, labels: List<String>, selected: Int, onSelect: (Int) -> Unit, note: String? = null, disabled: Boolean = false, last: Boolean = false) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Column(Modifier.fillMaxWidth().alpha(if (disabled) .4f else 1f)
        .drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = PandoraType.body)
            if (note != null) Text(note, style = PandoraType.caption, color = c.tertiary)
        }
        SegmentedControl(labels, selected, { if (!disabled) onSelect(it) })
    }
}
