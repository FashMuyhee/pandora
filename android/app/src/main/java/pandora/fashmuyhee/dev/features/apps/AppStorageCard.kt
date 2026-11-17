package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.InstalledApp
import pandora.fashmuyhee.dev.ui.*

/**
 * Storage used by one app, split into app, data and cache, with a way to clear the cache.
 *
 * @param onClearCache Opens the app's page in Android settings, the only place another app's cache can be cleared.
 */
@Composable internal fun AppStorageCard(app: InstalledApp, onClearCache: () -> Unit) {
    val c = LocalPandoraColors.current
    val (value, unit) = splitBytes(app.appBytes + app.dataBytes + app.cacheBytes)
    val split = app.splitCount.toInt()
    val rows = listOf(Triple("App", if (split > 0) "${split + 1} split APKs" else "One APK", app.appBytes) to Color(0xFFA8E07A)) +
        if (app.sizesKnown) listOf(Triple("Data", "Accounts, downloads, settings", app.dataBytes) to Color(0xFF6FE0CF), Triple("Cache", "Safe to clear", app.cacheBytes) to Color(0xFF5A5A64)) else emptyList()
    val used = if (app.lastUsedMs > 0) "Used ${timeAgo(app.lastUsedMs.toLong())}" else ""
    GroupCard(padded = false) { Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Row(Modifier.fillMaxWidth()) {
            Text("Storage used", Modifier.weight(1f).alignByBaseline(), style = PandoraType.subhead, color = c.secondary)
            if (used.isNotEmpty()) Text(used, Modifier.alignByBaseline(), style = PandoraType.caption, color = c.tertiary)
        }
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Text(value, Modifier.alignByBaseline(), style = PandoraType.display.copy(fontSize = 44.sp, lineHeight = 46.sp, letterSpacing = (-1.8).sp))
            Text(unit, Modifier.alignByBaseline(), style = PandoraType.headline, color = c.secondary)
        }
        Row(Modifier.fillMaxWidth().height(6.dp), horizontalArrangement = Arrangement.spacedBy(3.dp)) {
            rows.filter { it.first.third > 0 }.forEach { (row, color) -> Box(Modifier.weight(row.third.toFloat()).fillMaxHeight().background(color, CircleShape)) }
        }
        Column { rows.forEach { (row, color) ->
            Row(Modifier.fillMaxWidth().height(34.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatusDot(color); Text(row.first, Modifier.weight(1f), style = PandoraType.body.copy(fontSize = 14.sp))
                Text(row.second, style = PandoraType.caption, color = c.tertiary)
                Text(formatBytes(row.third), Modifier.width(76.dp), style = PandoraType.code.copy(fontSize = 13.sp), textAlign = TextAlign.End)
            }
        } }
        if (!app.sizesKnown) Text("Data and cache sizes need Usage access.", style = PandoraType.caption, color = c.tertiary)
        if (app.sizesKnown && app.cacheBytes > 0) {
            PandoraButton(onClearCache, Modifier.fillMaxWidth()) { Text("Clear cache · ${formatBytes(app.cacheBytes)}") }
            Text("Android only lets an app clear its own cache, so this opens the app's page in Settings: Storage & cache → Clear cache.", style = PandoraType.caption, color = c.tertiary)
        }
    } }
}
