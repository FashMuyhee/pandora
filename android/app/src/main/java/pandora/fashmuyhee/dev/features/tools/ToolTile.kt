package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** One tool on the Tools hub. */
internal data class Tool(val title: String, val sub: String, val icon: String, val open: () -> Unit)

/** 104 dp grid tile for a tool: icon well at the top, title and summary at the bottom. */
@Composable internal fun ToolTile(tool: Tool, modifier: Modifier) {
    val c = LocalPandoraColors.current
    val shape = RoundedCornerShape(24.dp)
    Column(modifier.height(104.dp).clip(shape).background(c.surface).border(1.dp, c.border, shape).clickable(onClick = tool.open)
        .clearAndSetSemantics { contentDescription = "${tool.title}, ${tool.sub}"; role = Role.Button }.padding(14.dp), verticalArrangement = Arrangement.SpaceBetween) {
        IconWell(tool.icon, 36.dp, 12.dp, c.raised, c.text, iconSize = 19.dp)
        Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(tool.title, style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold))
            Text(tool.sub, style = PandoraType.caption, color = c.tertiary, maxLines = 1)
        }
    }
}
