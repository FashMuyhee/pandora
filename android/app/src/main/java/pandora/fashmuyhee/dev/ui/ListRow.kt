package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*

/**
 * Standard grouped-list row: leading visual, title over an optional subtitle, trailing content and
 * chevron, with a hairline separator. Used by Settings, Tools, Clean and sheet menus.
 *
 * @param last Last row of its group, drawn without a separator.
 * @param dimmed Faded for features that are not built yet.
 * @param onClick Makes the row pressable; without it the row is static.
 * @param label Spoken description that replaces the row's text, only when the text alone would mislead (a "Soon" row).
 */
@Composable internal fun ListRow(
    title: String, subtitle: String? = null, leading: (@Composable () -> Unit)? = null, trailing: (@Composable RowScope.() -> Unit)? = null,
    chevron: Boolean = false, onClick: (() -> Unit)? = null, last: Boolean = false, minHeight: Dp = 56.dp, dimmed: Boolean = false,
    strongTitle: Boolean = false, danger: Boolean = false, label: String? = null,
) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Row(Modifier.fillMaxWidth().heightIn(min = minHeight).alpha(if (dimmed) .6f else 1f)
        .then(if (onClick != null) Modifier.clickable(role = Role.Button, onClick = onClick) else Modifier)
        // Merged rather than replaced, so the row keeps its visible text for TalkBack and for tests.
        .semantics(mergeDescendants = true) { if (label != null) contentDescription = label; if (onClick != null) role = Role.Button }
        .drawBehind { if (!last) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }
        .padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        leading?.invoke()
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            Text(title, maxLines = 1, overflow = TextOverflow.Ellipsis, color = if (danger) c.danger else c.text,
                style = if (strongTitle) PandoraType.body.copy(fontWeight = FontWeight.SemiBold) else PandoraType.body)
            if (!subtitle.isNullOrEmpty()) Text(subtitle, maxLines = 2, overflow = TextOverflow.Ellipsis, style = PandoraType.caption, color = c.tertiary)
        }
        trailing?.invoke(this)
        if (chevron) PandoraIcon("chevronRight", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
    }
}

