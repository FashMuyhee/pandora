package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp

/** Fifty-dp sheet action with a text-coloured icon and optional hint. */
@Composable internal fun ActionRow(title: String, subtitle: String = "", icon: String = "chevron", onClick: () -> Unit, danger: Boolean = false, trailing: @Composable (() -> Unit)? = null) {
    val c = LocalPandoraColors.current
    Row(Modifier.fillMaxWidth().heightIn(min = 50.dp).clickable(onClick = onClick).padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        PandoraIcon(icon, Modifier.size(20.dp), if (danger) c.danger else c.text)
        Text(title, Modifier.weight(1f), style = PandoraType.body, color = if (danger) c.danger else c.text)
        if (trailing != null) trailing() else if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.callout, color = c.tertiary)
        else PandoraIcon("chevron", Modifier.size(16.dp), c.tertiary)
    }
}
