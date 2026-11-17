package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.fileItem
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Document title and explicit file actions; large text on narrow displays moves actions to a second row. */
@Composable internal fun ViewerToolbar(path: String, app: AppViewModel, title: String = File(path).name, onBack: (() -> Unit)? = null, subtitle: String = "", controls: @Composable RowScope.() -> Unit = {}) {
    val c = LocalPandoraColors.current
    val actions: @Composable RowScope.() -> Unit = {
        controls()
        ViewerButton("share", "Share", { app.external { AppServices.storage.shareFile(path) } })
        ViewerButton("openWith", "Open with", { app.external { AppServices.storage.openWith(path) } })
        if (!path.contains("/vault-open/")) ViewerButton("trash", "Move to Trash", { app.showSheet("delete", listOf(fileItem(File(path)))) }, danger = true)
    }
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val stacked = LocalDensity.current.fontScale >= 1.5f && maxWidth < 400.dp
        Column {
            Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(start = 8.dp, end = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                BackButton({ if (onBack != null) onBack() else app.navigator.back() })
                Column(Modifier.weight(1f)) {
                    Text(title, style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (subtitle.isNotBlank()) Text(subtitle, style = PandoraType.code, color = c.secondary, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
                if (!stacked) actions()
            }
            if (stacked) Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 52.dp, end = 12.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), content = actions)
        }
    }
}
