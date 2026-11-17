package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Password input in Geist Mono with a show/hide eye, for the archive sheets. */
@Composable internal fun PasswordField(value: String, onChange: (String) -> Unit, invalid: Boolean = false, onDone: () -> Unit = {}, label: String = "Password") {
    val c = LocalPandoraColors.current
    var shown by remember { mutableStateOf(false) }
    FieldBox(value, onChange, label, invalid = invalid, onDone = onDone, password = true, secret = !shown, trailing = {
        Box(Modifier.size(44.dp).clip(CircleShape).toggleable(shown, onValueChange = { shown = it })
            .semantics { contentDescription = if (shown) "Hide password" else "Show password" }, contentAlignment = Alignment.Center) {
            PandoraIcon("eye", Modifier.size(20.dp), c.secondary)
        }
    })
}
