package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.ui.*

/**
 * One Settings row: 36 dp icon well, title and summary, then a status, mono value or "Soon" pill.
 *
 * @param onClick Makes the row navigable and adds a chevron.
 * @param status Coloured dot and label on the right ("All good").
 * @param value Monospace value on the right, such as the version.
 * @param soon Not built yet: dimmed with a "Soon" pill.
 */
@Composable internal fun SettingsRow(icon: String, title: String, sub: String, onClick: (() -> Unit)? = null, status: Pair<Color, String>? = null, value: String? = null, soon: Boolean = false, last: Boolean = false) {
    val c = LocalPandoraColors.current
    ListRow(title, sub, leading = { IconWell(icon, 36.dp, 10.dp, c.raised, c.text, iconSize = 18.dp) }, trailing = {
        if (status != null) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            StatusDot(status.first); Text(status.second, style = PandoraType.caption, color = c.secondary)
        }
        if (value != null) Text(value, style = PandoraType.code.copy(fontSize = 13.sp), color = c.secondary)
        if (soon) Pill("Soon", subtle = true)
    }, chevron = onClick != null, onClick = onClick, dimmed = soon, minHeight = 66.dp, last = last, label = "$title, $sub${if (soon) ", coming soon" else ""}")
}
