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

/** Home's "Tags" row: every tag in use with its count. Hidden while nothing is tagged. */
@Composable internal fun TagShelf(tags: List<TagSummary>, onOpen: (String) -> Unit) {
    if (tags.isEmpty()) return
    val c = LocalPandoraColors.current
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Text("Tags", Modifier.semantics { heading() }, style = PandoraType.title)
        Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            tags.forEach { tag ->
                Row(Modifier.height(38.dp).clip(CircleShape).background(c.surface).border(1.dp, c.border, CircleShape).clickable { onOpen(tag.id) }
                    .clearAndSetSemantics { contentDescription = "${tag.name}, ${tag.count} tagged"; role = Role.Button }.padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatusDot(runCatching { Color(android.graphics.Color.parseColor(tag.color)) }.getOrDefault(c.accent), 10.dp)
                    Text(tag.name, style = PandoraType.callout)
                    Text(tag.count.toString(), style = PandoraType.code, color = c.tertiary)
                }
            }
        }
    }
}
