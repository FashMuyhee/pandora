package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Shared labelled document search field with match position and both navigation directions. */
@Composable internal fun ViewerFindBar(label: String, query: String, onChange: (String) -> Unit, position: String, previous: () -> Unit, next: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        OutlinedTextField(query, onChange, Modifier.weight(1f), label = { Text(label) }, singleLine = true)
        Text(position, Modifier.padding(horizontal = 6.dp), style = PandoraType.code, color = LocalPandoraColors.current.secondary)
        ViewerButton("chevronUp", "Previous match", previous, enabled = position != "0" && position.isNotBlank())
        ViewerButton("chevronDown", "Next match", next, enabled = position != "0" && position.isNotBlank())
    }
}
