package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.fileItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Shared viewer actions; decrypted vault copies expose only read-only Share and Open with. */
@Composable internal fun ViewerToolbar(path: String, app: AppViewModel, title: String = File(path).name, onBack: (() -> Unit)? = null) {
    Row(Modifier.fillMaxWidth().heightIn(min = 64.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        RoundAction("back", "Back", { if (onBack != null) onBack() else app.navigator.back() })
        Text(title, Modifier.weight(1f), style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
        RoundAction("share", "Share", { app.external { AppServices.storage.shareFile(path) } })
        if (path.contains("/vault-open/")) RoundAction("openWith", "Open with", { app.external { AppServices.storage.openWith(path) } })
        else RoundAction("more", "File actions", { app.showSheet("actions", listOf(fileItem(File(path)))) })
    }
}
