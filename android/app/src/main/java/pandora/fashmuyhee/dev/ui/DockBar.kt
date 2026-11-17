package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*

/**
 * The floating dock, centred; with a [fab] (Files tab) it moves to the left edge so the create
 * button fits beside it, as in the original Browser artboard.
 */
@Composable internal fun DockBar(selected: String, onSelect: (String) -> Unit, fab: (@Composable () -> Unit)? = null) {
    if (fab == null) { GlassDock(selected, onSelect); return }
    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.Bottom) {
        GlassDock(selected, onSelect)
        fab()
    }
}
