package pandora.fashmuyhee.dev.features.actions

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.selection.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.services.StorageVolumeInfo
import pandora.fashmuyhee.dev.ui.*

/** One card per storage volume (Internal, SD card) with a usage bar and free space. */
@Composable internal fun VolumeCards(volumes: List<StorageVolumeInfo>, selected: String?, onSelect: (String) -> Unit) {
    val c = LocalPandoraColors.current
    Row(Modifier.selectableGroup(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        volumes.forEach { volume ->
            val on = volume.path == selected
            val used = if (volume.totalBytes > 0) ((volume.totalBytes - volume.freeBytes) / volume.totalBytes).toFloat().coerceIn(0f, 1f) else 0f
            val tint = if (on) c.accent else c.secondary
            val shape = RoundedCornerShape(20.dp)
            Column(Modifier.weight(1f).clip(shape).background(if (on) c.accentSoft else c.surface).border(1.dp, if (on) c.accent else c.border, shape)
                .selectable(on, role = Role.RadioButton) { onSelect(volume.path) }.padding(horizontal = 14.dp, vertical = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    PandoraIcon(if (volume.isPrimary) "home" else "sdCard", Modifier.size(16.dp), tint)
                    Text(if (volume.isPrimary) "Internal" else volume.label, style = PandoraType.label, maxLines = 1)
                }
                Box(Modifier.fillMaxWidth().height(4.dp).clip(RoundedCornerShape(2.dp)).background(c.raised)) {
                    Box(Modifier.fillMaxWidth(used).fillMaxHeight().background(tint, RoundedCornerShape(2.dp)))
                }
                Text("${formatBytes(volume.freeBytes)} free", style = PandoraType.code.copy(fontSize = 11.sp), color = c.secondary)
            }
        }
    }
}
