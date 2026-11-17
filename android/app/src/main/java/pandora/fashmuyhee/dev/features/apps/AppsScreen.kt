package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Sort chip order and labels; "used" is the saved key for Recent. */
private val sorts = listOf("size" to "Size", "name" to "Name", "used" to "Recent")

/** App manager: installed apps by size with search, a sort pill, User/System chips and expandable rows. */
@Composable internal fun AppsScreen(app: AppViewModel, model: AppsViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val apps by model.apps.collectAsState()
    val loading by model.loading.collectAsState()
    val error by model.error.collectAsState()
    val query by model.query.collectAsState()
    val system by model.system.collectAsState()
    val sort by model.sort.collectAsState()
    var searching by remember { mutableStateOf(false) }
    var expanded by remember { mutableStateOf("") }
    var usage by remember { mutableStateOf(AppServices.apps.hasUsageAccess()) }
    LifecycleResumeEffect(Unit) { model.refresh(); usage = AppServices.apps.hasUsageAccess(); onPauseOrDispose {} }
    val inTab = apps.filter { it.system == system }
    val shown = inTab.filter { it.label.contains(query, true) || it.packageName.contains(query, true) }.let { items -> when (sort) {
        "name" -> items.sortedBy { it.label.lowercase() }; "used" -> items.sortedByDescending { it.lastUsedMs }; else -> items.sortedByDescending { it.appBytes + it.dataBytes + it.cacheBytes }
    } }
    val label = sorts.first { it.first == sort }.second
    val summary = if (loading && apps.isEmpty()) "Reading installed apps…" else "${plural(inTab.size, "app")} · ${formatBytes(inTab.sumOf { it.appBytes + it.dataBytes + it.cacheBytes })} · ${if (system) "updates only" else "sorted by ${label.lowercase()}"}"
    LocationScaffold("Apps", summary, { app.navigator.back() }, eyebrow = { Text("Tools / Apps", style = PandoraType.subhead, color = c.tertiary) }, actions = {
        RoundAction("search", "Search apps", { searching = !searching; if (!searching) model.query.value = "" })
        Row(Modifier.height(40.dp).clip(CircleShape).background(c.control).clickable { model.sort.value = sorts[(sorts.indexOfFirst { it.first == sort } + 1) % sorts.size].first }
            .clearAndSetSemantics { contentDescription = "Sort by ${label.lowercase()}"; role = Role.Button }.padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            PandoraIcon("arrowDown", Modifier.size(14.dp), strokeWidth = 2f); Text(label, style = PandoraType.callout)
        }
    }) {
        item { Column(Modifier.padding(horizontal = 20.dp).padding(top = 14.dp, bottom = 8.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            if (searching) PandoraField(query, { model.query.value = it }, placeholder = "Search apps", leadingIcon = { PandoraIcon("search", Modifier.size(18.dp), c.tertiary) },
                trailingIcon = if (query.isNotEmpty()) ({ Box(Modifier.clickable { model.query.value = "" }.semantics { contentDescription = "Clear search" }) { PandoraIcon("close", Modifier.size(18.dp), c.tertiary) } }) else null)
            if (!usage) UsageAccessBanner { app.holdExternalLock = true; AppServices.apps.openUsageAccessSettings() }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ChoiceChip("User  ${formatCount(apps.count { !it.system })}", !system, { model.system.value = false })
                ChoiceChip("System  ${formatCount(apps.count { it.system })}", system, { model.system.value = true })
            }
        } }
        if (error.isNotBlank()) item { StatusMessage("Couldn't read apps", error, "apk", "Try again", { model.refresh() }) }
        if (shown.isEmpty()) item { Text(if (loading) "Reading installed apps…" else if (query.isNotBlank()) "No apps match." else "No apps here.", Modifier.padding(horizontal = 20.dp, vertical = 16.dp), style = PandoraType.callout, color = c.tertiary) }
        items(shown, key = { it.packageName }) { installed -> Box(Modifier.padding(horizontal = 12.dp)) {
            InstalledAppRow(installed, expanded == installed.packageName, { expanded = if (expanded == installed.packageName) "" else installed.packageName }, { model.backup(installed.packageName, app) },
                { app.external { AppServices.apps.uninstall(installed.packageName) } }) { app.navigator.open(Destination("appDetail", installed.packageName)) }
        } }
    }
}
