package pandora.fashmuyhee.dev.features.wifi

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.*
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.services.WifiLogItem
import pandora.fashmuyhee.dev.ui.*

/** "Activity · This session": uploads and downloads with live progress. */
@Composable internal fun WifiActivity(log: List<WifiLogItem>) {
    val c = LocalPandoraColors.current
    val separator = c.separator
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 4.dp)) {
            Text("Activity", Modifier.weight(1f).alignByBaseline(), style = PandoraType.headline); Text("This session", Modifier.alignByBaseline(), style = PandoraType.caption, color = c.tertiary)
        }
        GroupCard(padded = false) {
            if (log.isEmpty()) Text("Files sent or received show here", Modifier.padding(16.dp), style = PandoraType.callout, color = c.tertiary)
            log.forEachIndexed { i, item ->
                val active = item.state == "active"
                val tint = if (item.state == "failed") c.danger else if (active) c.accent else c.secondary
                Row(Modifier.fillMaxWidth().drawBehind { if (i < log.lastIndex) drawRect(separator, Offset(0f, size.height - 1.dp.toPx()), Size(size.width, 1.dp.toPx())) }.padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    PandoraIcon(if (item.upload) "download" else "share", Modifier.size(18.dp), tint)
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(item.name, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
                        if (active && item.total > 0) Box(Modifier.fillMaxWidth().height(3.dp).background(c.raised, CircleShape)) { Box(Modifier.fillMaxWidth((item.bytes / item.total).toFloat().coerceIn(0f, 1f)).fillMaxHeight().background(c.accent)) }
                        Text(logMeta(item), style = PandoraType.code, color = tint)
                    }
                }
            }
        }
    }
}
