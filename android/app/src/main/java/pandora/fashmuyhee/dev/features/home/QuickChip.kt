package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** 40 dp outlined chip with a coloured icon, label and optional count. */
@Composable internal fun QuickChip(label: String, icon: String, color: Color, count: String?, onClick: () -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.height(40.dp).clip(CircleShape).background(c.surface).border(1.dp, c.border, CircleShape).clickable(onClick = onClick)
        .clearAndSetSemantics { contentDescription = if (count != null) "$label, $count" else label; role = Role.Button }
        .padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        PandoraIcon(icon, Modifier.size(16.dp), color)
        Text(label, style = PandoraType.callout)
        if (count != null) Text(count, style = PandoraType.callout, color = c.tertiary)
    }
}
