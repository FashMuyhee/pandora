package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Floating read/edit status and save action, stacked when large type needs the full viewport width. */
@Composable internal fun TextStatusBar(editing: Boolean, line: Int, saving: Boolean, canEdit: Boolean, modifier: Modifier = Modifier, onEdit: () -> Unit) {
    val c = LocalPandoraColors.current
    val status: @Composable (Modifier) -> Unit = { bounds ->
        Surface(modifier = bounds, shape = CircleShape, color = c.sheet, border = BorderStroke(1.dp, c.border)) {
            Row(Modifier.heightIn(min = 56.dp).padding(horizontal = 18.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                PandoraIcon(if (editing) "rename" else "lock", Modifier.size(16.dp), c.secondary)
                Text("${if (editing) "Editing" else "Read-only"} · Ln $line", style = PandoraType.code, color = c.secondary)
            }
        }
    }
    val button: @Composable () -> Unit = {
        if (canEdit) Button(onEdit, Modifier.heightIn(min = 56.dp), shape = CircleShape, enabled = !saving, colors = ButtonDefaults.buttonColors(containerColor = c.text, contentColor = c.ground)) { Text(if (saving) "Saving…" else if (editing) "Save" else "Edit") }
    }
    BoxWithConstraints(modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 24.dp)) {
        if (LocalDensity.current.fontScale >= 1.5f && maxWidth < 400.dp) Column(verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.End) {
            status(Modifier.fillMaxWidth())
            button()
        } else Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            status(Modifier.weight(1f, fill = false))
            button()
        }
    }
}
