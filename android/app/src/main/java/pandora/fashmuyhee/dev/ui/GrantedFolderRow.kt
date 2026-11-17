package pandora.fashmuyhee.dev.ui

import androidx.compose.foundation.layout.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.files.plural
import pandora.fashmuyhee.dev.services.GrantedFolders

/** One granted folder in onboarding: name, item count read off the main thread, and Remove. */
@Composable internal fun GrantedFolderRow(name: String, uri: String, onRemove: () -> Unit) {
    val c = LocalPandoraColors.current
    val context = LocalContext.current
    val count by produceState(-2, uri) { value = GrantedFolders.count(context, uri) }
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(start = 16.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        PandoraIcon("folder", Modifier.size(22.dp), c.accent)
        Column(Modifier.weight(1f)) {
            Text(name, style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text(when (count) { -2 -> "Counting…"; -1 -> "Granted"; else -> plural(count, "item") }, style = PandoraType.caption, color = c.tertiary)
        }
        RoundAction("close", "Remove $name", onRemove)
    }
}
