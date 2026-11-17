package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** A folder in the picker tree: expand chevron, name, item count and a check when chosen. */
@Composable internal fun FolderTreeRow(row: TreeRow, selected: Boolean, onToggle: (String) -> Unit, onSelect: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().height(46.dp).clip(RoundedCornerShape(14.dp)).background(if (selected) c.accentSoft else Color.Transparent).padding(start = (row.depth * 18).dp),
        verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(32.dp, 44.dp).then(if (row.expandable) Modifier.clickable(role = Role.Button) { onToggle(row.path) }
            .semantics { contentDescription = "${if (row.expanded) "Collapse" else "Expand"} ${row.name}" } else Modifier), contentAlignment = Alignment.Center) {
            if (row.expandable) PandoraIcon("chevronRight", Modifier.size(16.dp).rotate(if (row.expanded) 90f else 0f), c.tertiary, strokeWidth = 2f)
        }
        Row(Modifier.weight(1f).height(44.dp).selectable(selected, role = Role.Button) { onSelect(row.path) }.padding(end = 12.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            PandoraIcon("folder", Modifier.size(20.dp), c.kind("folder").fg)
            Text(row.name, Modifier.weight(1f), style = PandoraType.body.copy(fontWeight = if (selected) FontWeight.SemiBold else FontWeight.Normal), maxLines = 1, overflow = TextOverflow.Ellipsis)
            if (row.count >= 0) Text(formatCount(row.count), style = PandoraType.code.copy(fontSize = 11.sp), color = c.tertiary)
            if (selected) PandoraIcon("check", Modifier.size(16.dp), c.accent, strokeWidth = 2.4f)
        }
    }
}
