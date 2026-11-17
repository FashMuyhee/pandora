package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.*
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.*
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.InstalledApp
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** App, data and cache colours of the size bar. */
private val appColor = Color(0xFFA8E07A); private val dataColor = Color(0xFF6FE0CF); private val cacheColor = Color(0xFF5A5A64)

/** "v2.1.5 · Used 3 h ago", or "Not used in 90 days". */
private fun usedLine(app: InstalledApp): String {
    val used = if (app.lastUsedMs > 0) (if (System.currentTimeMillis() - app.lastUsedMs > 90L * 86_400_000) "Not used in 90 days" else "Used ${timeAgo(app.lastUsedMs.toLong())}") else if (app.sizesKnown) "Not used recently" else ""
    return listOf(if (app.versionName.isNotBlank()) "v${app.versionName}" else "", used).filter { it.isNotBlank() }.joinToString(" · ")
}

/** An app with its size; expands to the app, data and cache split with Backup APK, Uninstall and Details. */
@Composable internal fun InstalledAppRow(app: InstalledApp, expanded: Boolean, onToggle: () -> Unit, onBackup: () -> Unit, onUninstall: () -> Unit, onDetails: () -> Unit) {
    val c = LocalPandoraColors.current
    val icon by produceState("", app.packageName, app.updatedMs) { value = AppServices.apps.appIcon(app.packageName).await() }
    val total = (app.appBytes + app.dataBytes + app.cacheBytes).toLong()
    val shape = RoundedCornerShape(20.dp)
    Column(Modifier.fillMaxWidth().padding(bottom = 2.dp).clip(shape).background(if (expanded) c.surface else Color.Transparent).border(1.dp, if (expanded) c.border else Color.Transparent, shape)) {
        Row(Modifier.fillMaxWidth().height(64.dp).clickable(onClick = onToggle).semantics { contentDescription = "${app.label}, ${formatBytes(total)}"; stateDescription = if (expanded) "Expanded" else "Collapsed" }.padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            if (icon.isNotBlank()) AsyncImage(File(icon), null, Modifier.size(42.dp), contentScale = ContentScale.Fit) else IconWell("apps", 42.dp, 12.dp, c.raised, c.secondary)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                Text(app.label, style = PandoraType.body, maxLines = 1, overflow = TextOverflow.Ellipsis)
                Text(usedLine(app), style = PandoraType.caption, color = c.tertiary, maxLines = 1)
            }
            Text(formatBytes(total), style = PandoraType.code.copy(fontSize = 13.sp))
            PandoraIcon(if (expanded) "chevronUp" else "chevronDown", Modifier.size(16.dp), c.tertiary, strokeWidth = 2f)
        }
        if (expanded) Column(Modifier.padding(start = 64.dp, end = 12.dp, top = 2.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(Modifier.fillMaxWidth().height(6.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                listOf(app.appBytes to appColor, app.dataBytes to dataColor, app.cacheBytes to cacheColor).filter { it.first > 0 }.forEach { (bytes, color) -> Box(Modifier.weight(bytes.toFloat()).fillMaxHeight().background(color, CircleShape)) }
            }
            Text("App ${formatBytes(app.appBytes)}${if (app.sizesKnown) "   Data ${formatBytes(app.dataBytes)}   Cache ${formatBytes(app.cacheBytes)}" else ""}", style = PandoraType.code.copy(fontSize = 11.sp), color = c.secondary)
            @OptIn(ExperimentalLayoutApi::class)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                AppPill("Backup APK", c.border, c.text, "download", onClick = onBackup)
                AppPill("Uninstall", c.dangerSoft, c.danger, onClick = onUninstall)
                AppPill("Details", c.accent, c.onAccent, fill = c.accent, onClick = onDetails)
            }
        }
    }
}

/** 36 dp outlined (or filled) pill used for an app's actions. */
@Composable private fun AppPill(label: String, border: Color, fg: Color, icon: String? = null, fill: Color = Color.Transparent, onClick: () -> Unit) {
    Row(Modifier.height(36.dp).clip(CircleShape).background(fill).border(1.dp, border, CircleShape).clickable(role = Role.Button, onClick = onClick).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        if (icon != null) PandoraIcon(icon, Modifier.size(14.dp), fg, strokeWidth = 2f)
        Text(label, style = PandoraType.callout.copy(fontWeight = if (fill != Color.Transparent) FontWeight.SemiBold else FontWeight.Medium), color = fg)
    }
}
