package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.IconButton
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/**
 * Named 44 dp viewer control with an optional selected state for toggles.
 * @param selected Null for actions; a Boolean exposes toggle selection to accessibility services.
 */
@Composable internal fun ViewerButton(icon: String, label: String, onClick: () -> Unit, modifier: Modifier = Modifier, selected: Boolean? = null, danger: Boolean = false, enabled: Boolean = true) {
    val c = LocalPandoraColors.current
    IconButton(onClick, modifier.size(44.dp).background(if (selected == true) c.raised else Color.Transparent, CircleShape).semantics {
        contentDescription = label
        selected?.let { this.selected = it }
    }, enabled = enabled) {
        val ink = if (!enabled) c.secondary else if (danger) c.danger else if (selected == true && icon == "heart") c.favourite else if (selected == true) c.accent else c.text
        PandoraIcon(icon, Modifier.size(20.dp), ink, fill = if (selected == true && icon == "heart") ink else Color.Transparent)
    }
}
