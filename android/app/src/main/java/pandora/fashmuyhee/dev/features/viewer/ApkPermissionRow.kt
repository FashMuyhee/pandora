package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.services.ApkPermission
import pandora.fashmuyhee.dev.ui.*

/** Permission name and sensitive badge; expanding reveals the exact manifest permission constant. */
@Composable internal fun ApkPermissionRow(permission: ApkPermission) {
    var expanded by remember(permission.name) { mutableStateOf(false) }
    val c = LocalPandoraColors.current
    val title = permission.label.ifBlank { permission.name.substringAfterLast('.').lowercase().replace('_', ' ') }.replaceFirstChar { it.uppercase() }
    Column(Modifier.fillMaxWidth().background(if (expanded) c.control else c.ground, RoundedCornerShape(14.dp)).clickable(role = Role.Button) { expanded = !expanded }
        .semantics { contentDescription = "$title${if (permission.sensitive) ", sensitive" else ""}"; stateDescription = if (expanded) "Expanded" else "Collapsed" }.padding(12.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            PandoraIcon("shield", Modifier.size(18.dp), if (permission.sensitive) c.warning else c.secondary)
            Text(title, Modifier.weight(1f), style = PandoraType.body, maxLines = if (expanded) Int.MAX_VALUE else 1, overflow = TextOverflow.Ellipsis)
            if (permission.sensitive) Text("Sensitive", style = PandoraType.micro, color = c.warning)
            PandoraIcon(if (expanded) "chevronUp" else "chevronDown", Modifier.size(16.dp), c.secondary)
        }
        if (expanded) Text(permission.name.removePrefix("android.permission."), Modifier.padding(start = 30.dp, top = 6.dp), style = PandoraType.code, color = c.secondary)
    }
}
