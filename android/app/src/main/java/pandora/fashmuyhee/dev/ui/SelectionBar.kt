package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel

/** Existing floating multi-select actions replace the dock while files are selected. */
@Composable internal fun SelectionBar(app: AppViewModel) {
    Surface(shape = CircleShape, color = LocalPandoraColors.current.control, border = BorderStroke(1.dp, LocalPandoraColors.current.border), shadowElevation = 6.dp) {
        Row(Modifier.height(64.dp).padding(horizontal = 8.dp), horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
            listOf("copy" to "Copy", "move" to "Move", "share" to "Share", "trash" to "Delete", "more" to "More actions").forEach { (icon, label) ->
                IconButton({ if (icon == "more") app.showSheet("actions") else app.action(if (icon == "trash") "delete" else icon, app.selection.value) }, Modifier.size(48.dp).semantics { contentDescription = label }) { PandoraIcon(icon, color = if (icon == "trash") LocalPandoraColors.current.danger else LocalPandoraColors.current.text) }
            }
        }
    }
}
