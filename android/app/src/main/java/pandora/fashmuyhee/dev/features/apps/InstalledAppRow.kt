package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.services.InstalledApp
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Installed-app row with a cached native package icon and the actual known size. */
@Composable internal fun InstalledAppRow(app: InstalledApp, onClick: () -> Unit) {
    val icon by produceState("", app.packageName, app.updatedMs) { value = AppServices.apps.appIcon(app.packageName).await() }
    Row(Modifier.fillMaxWidth().heightIn(min = 72.dp).clickable(onClick = onClick).padding(horizontal = 20.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        if (icon.isNotBlank()) AsyncImage(File(icon), null, Modifier.size(44.dp), contentScale = ContentScale.Fit) else PandoraIcon("apk", Modifier.size(44.dp))
        Column(Modifier.weight(1f)) {
            Text(app.label, style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
            Text("${app.versionName} · ${formatBytes(app.appBytes + app.dataBytes + app.cacheBytes)}${if (!app.sizesKnown) " APK" else ""}", style = PandoraType.caption, color = LocalPandoraColors.current.secondary)
        }
        PandoraIcon("chevron", color = LocalPandoraColors.current.secondary)
    }
}
