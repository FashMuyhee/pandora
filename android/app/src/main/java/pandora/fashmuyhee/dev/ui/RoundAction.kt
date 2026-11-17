package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp

/** Round header control; folder bars use the original smaller, borderless variant. */
@Composable internal fun RoundAction(icon: String, label: String, onClick: () -> Unit, modifier: Modifier = Modifier, enabled: Boolean = true, compact: Boolean = false) {
    val c = LocalPandoraColors.current
    IconButton(onClick, modifier.size(if (compact) 40.dp else 44.dp).background(c.control, CircleShape)
        .then(if (compact) Modifier else Modifier.border(1.dp, c.border, CircleShape)).semantics { contentDescription = label }, enabled = enabled) {
        PandoraIcon(icon, Modifier.size(if (compact) 18.dp else 20.dp), if (enabled) c.text else c.tertiary)
    }
}
