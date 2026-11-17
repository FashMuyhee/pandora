package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp

/** Lifecycle of a long-running sheet action. */
internal enum class Phase { IDLE, WORKING, DONE }

/**
 * Primary sheet button that shows an action's progress: accent while idle, raised with a
 * progress fill while working, success green with a check once done.
 *
 * @param labels Label per phase, such as "Compress", "Compressing…", "Saved".
 * @param progress Fill from 0 to 1 while working; null shows the label only.
 */
@Composable internal fun PhaseButton(phase: Phase, labels: List<String>, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, progress: Float? = null) {
    val c = LocalPandoraColors.current
    val idle = phase == Phase.IDLE
    val background = when (phase) { Phase.DONE -> c.success; Phase.WORKING -> c.raised; Phase.IDLE -> c.accent }
    val content = if (phase == Phase.WORKING) c.text else c.onAccent
    val fill = c.accent.copy(alpha = .32f)
    Row(modifier.height(54.dp).alpha(if (!enabled && idle) .45f else 1f).clip(CircleShape).background(background)
        .drawBehind { if (phase == Phase.WORKING && progress != null) drawRect(fill, size = size.copy(width = size.width * progress)) }
        .clickable(enabled = enabled && idle, role = Role.Button, onClick = onClick)
        .semantics { if (phase == Phase.WORKING && progress != null) progressBarRangeInfo = ProgressBarRangeInfo(progress, 0f..1f) }
        .padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally)) {
        if (phase == Phase.DONE) PandoraIcon("check", Modifier.size(18.dp), content, strokeWidth = 2.4f)
        Text(labels[phase.ordinal], style = PandoraType.body.copy(fontWeight = FontWeight.SemiBold), color = content, maxLines = 1)
    }
}
