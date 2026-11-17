package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * One choice in a radio list on a surface, such as the Extract sheet's "Extract to".
 *
 * @param detail Mono line under the title, usually a path, cut from the start when long.
 * @param chevron Draws a chevron because the row opens a picker.
 */
@Composable internal fun RadioRow(title: String, detail: String, selected: Boolean, onClick: () -> Unit, chevron: Boolean = false, last: Boolean = false) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Row(Modifier.fillMaxWidth().heightIn(min = 60.dp).background(if (selected) c.accentSoft else Color.Transparent).selectable(selected, role = Role.RadioButton, onClick = onClick)
        .drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Box(Modifier.size(22.dp).border(2.dp, if (selected) c.accent else c.grabber, CircleShape), contentAlignment = Alignment.Center) {
            if (selected) Box(Modifier.size(10.dp).background(c.accent, CircleShape))
        }
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, style = PandoraType.body)
            Text(detail, style = PandoraType.code, color = c.tertiary, maxLines = 1, overflow = TextOverflow.StartEllipsis)
        }
        if (chevron) PandoraIcon("chevronRight", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
    }
}
