package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.features.home.categoryColor
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/**
 * Trash summary: total size, Empty trash, a breakdown bar by type and the auto-delete period.
 *
 * @param retentionDays Auto-delete period in days; 0 keeps items until deleted.
 * @param onCycleRetention Steps to the next period (7, 30, 60 days, never).
 */
@Composable internal fun TrashStorageCard(items: List<TrashItem>, retentionDays: Int, onCycleRetention: () -> Unit, onEmpty: () -> Unit) {
    val c = LocalPandoraColors.current
    val total = items.sumOf { it.size }
    val (value, unit) = if (items.isEmpty()) "0" to "MB" else splitBytes(total)
    val byType = items.groupBy { item -> if (item.directory) "other" else when (kindOf(item.name)) { "image" -> "photos"; "video" -> "videos"; "archive" -> "archives"; "pdf", "sheet", "doc" -> "documents"; else -> "other" } }.mapValues { (_, list) -> list.sumOf { it.size } }
    val separator = c.separator
    GroupCard(padded = false) { Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(value, Modifier.alignByBaseline(), style = PandoraType.display.copy(fontSize = 40.sp, lineHeight = 42.sp, letterSpacing = (-1.6).sp))
                    Text(unit, Modifier.alignByBaseline(), style = PandoraType.body, color = c.secondary)
                }
                Text("${plural(items.size, "item")} · on this phone", style = PandoraType.caption, color = c.tertiary)
            }
            if (items.isNotEmpty()) Row(Modifier.height(40.dp).clip(CircleShape).border(1.dp, c.danger.copy(alpha = .33f), CircleShape).clickable(role = Role.Button, onClick = onEmpty).padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                PandoraIcon("trash", Modifier.size(16.dp), c.danger); Text("Empty trash", style = PandoraType.label, color = c.danger)
            }
        }
        Row(Modifier.fillMaxWidth().height(6.dp).clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            if (total == 0L) Box(Modifier.weight(1f).fillMaxHeight().background(c.raised, CircleShape))
            else listOf("photos", "videos", "archives", "documents", "other").filter { (byType[it] ?: 0) > 0 }.forEach { key ->
                Box(Modifier.weight(byType.getValue(key).toFloat()).fillMaxHeight().background(categoryColor(key), CircleShape))
            }
        }
        Row(Modifier.fillMaxWidth().drawBehind { drawRect(separator, Offset.Zero, Size(size.width, 1.dp.toPx())) }.padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            PandoraIcon("info", Modifier.size(16.dp), c.tertiary)
            Text(if (retentionDays == 0) "Items stay until you delete them" else "Items are deleted forever after", Modifier.weight(1f), style = PandoraType.subhead, color = c.secondary)
            Row(Modifier.height(32.dp).clip(CircleShape).background(c.raised).clickable(onClick = onCycleRetention)
                .clearAndSetSemantics { contentDescription = "Auto-delete: ${if (retentionDays == 0) "never" else "$retentionDays days"}. Tap to change."; role = Role.Button }
                .padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(if (retentionDays == 0) "Never" else "$retentionDays days", style = PandoraType.code)
                PandoraIcon("chevronDown", Modifier.size(12.dp), c.secondary, strokeWidth = 2.2f)
            }
        }
    } }
}
