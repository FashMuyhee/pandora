package pandora.fashmuyhee.dev.features.tools

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.features.home.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Storage analyzer teaser: scan status, mini treemap and used/total figure; opens the analyzer. */
@Composable internal fun StorageAnalyzerCard(onClick: () -> Unit, model: HomeViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val state by model.state.collectAsState()
    val scannedAt by AppServices.files.scannedAt.collectAsState()
    val primary = state.volumes.firstOrNull { it.isPrimary }
    val used = ((primary?.totalBytes ?: 0.0) - (primary?.freeBytes ?: 0.0)).coerceAtLeast(0.0)
    val total = primary?.let { formatBytes(it.totalBytes) }
    val status = if (state.scanning && !state.scanned) "Scanning…" else if (state.scanned) "Scanned ${scannedAt?.let(::timeAgo) ?: "earlier"} · ${formatCount(state.files)} files" else "Needs All files access"
    val shape = RoundedCornerShape(24.dp)
    Column(Modifier.fillMaxWidth().clip(shape).background(c.surface).border(1.dp, c.border, shape).clickable(onClick = onClick)
        .clearAndSetSemantics { contentDescription = "Storage analyzer. ${formatBytes(used)} used of ${total ?: "unknown"}."; role = Role.Button }
        .padding(16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            IconWell("analyzer", 40.dp, 12.dp, c.raised, c.text, iconSize = 20.dp)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                Text("Storage analyzer", style = PandoraType.headline)
                Text(status, style = PandoraType.caption, color = c.tertiary)
            }
            PandoraIcon("chevronRight", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
        }
        MiniTreemap(buildSegments(state, used).sortedByDescending { it.bytes })
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(formatBytes(used), Modifier.alignByBaseline(), style = PandoraType.code.copy(fontSize = 20.sp, lineHeight = 24.sp))
            Text("used of ${total ?: "—"}", Modifier.alignByBaseline(), style = PandoraType.subhead, color = c.secondary)
        }
    }
}
