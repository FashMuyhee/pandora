package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** How a field's value checks out: allowed, allowed with a caveat, blocked, or nothing to check yet. */
internal enum class HintTone { OK, WARN, BAD, MUTED }

/** Icon and message line under a form field, coloured by [tone] and announced politely. */
@Composable internal fun ValidationHint(tone: HintTone, message: String, trailing: (@Composable () -> Unit)? = null) {
    val c = LocalPandoraColors.current
    val color = when (tone) { HintTone.OK -> c.success; HintTone.WARN -> c.warning; HintTone.BAD -> c.danger; HintTone.MUTED -> c.tertiary }
    Row(Modifier.padding(horizontal = 4.dp).heightIn(min = 18.dp).semantics { liveRegion = LiveRegionMode.Polite }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        PandoraIcon(when (tone) { HintTone.OK -> "check"; HintTone.MUTED -> "info"; else -> "warn" }, Modifier.size(14.dp), color, strokeWidth = 2.2f)
        Text(message, Modifier.weight(1f), style = PandoraType.subhead, color = color)
        trailing?.invoke()
    }
}
