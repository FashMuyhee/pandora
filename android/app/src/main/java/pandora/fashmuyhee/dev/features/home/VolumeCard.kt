package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.openFolder
import pandora.fashmuyhee.dev.services.StorageVolumeInfo
import pandora.fashmuyhee.dev.ui.*
import kotlin.math.roundToLong

/** Compact card for a removable volume with a usage meter; eject opens Android's Storage settings. */
@Composable internal fun VolumeCard(volume: StorageVolumeInfo) {
    val c = LocalPandoraColors.current
    val used = (volume.totalBytes - volume.freeBytes).coerceAtLeast(0.0)
    // A drive that is still mounting can report 0 bytes in total.
    val fill = if (volume.totalBytes > 0) (used / volume.totalBytes).coerceIn(0.0, 1.0).toFloat() else 0f
    val shape = RoundedCornerShape(16.dp)
    Row(Modifier.fillMaxWidth().clip(shape).background(c.surface).border(1.dp, c.border, shape)
        .clickable { AppServices.activity?.openFolder(volume.path) }.semantics { contentDescription = "${volume.label}, ${formatBytes(used)} of ${formatBytes(volume.totalBytes)} used" }
        .padding(start = 14.dp, end = 8.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        PandoraIcon("sdCard", Modifier.size(18.dp), c.secondary)
        Text(volume.label, Modifier.weight(1f), style = PandoraType.body.copy(fontSize = 14.sp), maxLines = 1)
        Box(Modifier.width(64.dp).height(4.dp).background(c.free, CircleShape)) { Box(Modifier.fillMaxWidth(fill).fillMaxHeight().background(c.accent, CircleShape)) }
        Text("${(used / 1e9).roundToLong()}/${(volume.totalBytes / 1e9).roundToLong()} GB", style = PandoraType.code, color = c.secondary)
        if (volume.isRemovable) Box(Modifier.size(36.dp).clip(CircleShape).background(c.raised).clickable { AppServices.storage.openStorageSettings() }
            .semantics { contentDescription = "Eject ${volume.label}"; role = Role.Button }, contentAlignment = Alignment.Center) { PandoraIcon("eject", Modifier.size(16.dp)) }
    }
}
