package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.ui.*

/** A Clean group: tap to include or exclude (struck through when out), chevron to review its files. */
@Composable internal fun CleanGroupRow(title: String, subtitle: String, icon: String, bytes: Long, included: Boolean, onToggle: () -> Unit, onReview: () -> Unit, last: Boolean) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    val amount = formatBytes(bytes)
    Row(Modifier.fillMaxWidth().height(68.dp).drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }, verticalAlignment = Alignment.CenterVertically) {
        Row(Modifier.weight(1f).fillMaxHeight().toggleable(included, role = Role.Switch) { onToggle() }
            .clearAndSetSemantics { contentDescription = "${if (included) "Included" else "Excluded"}: $title, $amount"; role = Role.Switch }
            .alpha(if (included) 1f else .42f).padding(start = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            IconWell(icon, 40.dp, 12.dp, c.raised, c.text, iconSize = 20.dp)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text(title, style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold))
                Text(subtitle, style = PandoraType.caption, color = c.tertiary, maxLines = 1)
            }
            Text(amount, style = PandoraType.code.copy(fontSize = 13.sp, textDecoration = if (included) null else TextDecoration.LineThrough), color = c.secondary)
        }
        Box(Modifier.width(44.dp).fillMaxHeight().clickable(onClick = onReview).semantics { contentDescription = "Review ${title.lowercase()}"; role = Role.Button }, contentAlignment = Alignment.Center) {
            PandoraIcon("chevronRight", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
        }
    }
}
