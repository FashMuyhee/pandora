package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*

/**
 * Title block at the top of a form sheet, with an optional leading thumbnail.
 *
 * @param mono Shows the subtitle in Geist Mono (file metadata).
 */
@Composable internal fun SheetTitle(title: String, subtitle: String, mono: Boolean = false, leading: (@Composable () -> Unit)? = null) {
    val c = LocalPandoraColors.current
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        leading?.invoke()
        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
            Text(title, Modifier.semantics { heading() }, style = PandoraType.title.copy(fontSize = 22.sp, letterSpacing = (-.5).sp))
            Text(subtitle, style = if (mono) PandoraType.code else PandoraType.bodyRegular.copy(fontSize = 14.sp), color = c.secondary, maxLines = 2, overflow = TextOverflow.Ellipsis)
        }
    }
}
