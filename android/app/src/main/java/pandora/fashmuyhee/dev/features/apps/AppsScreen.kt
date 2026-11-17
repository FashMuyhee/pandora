package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** App manager with user/system updates, search, sorting and Usage access recovery. */
@Composable internal fun AppsScreen(app: AppViewModel, model: AppsViewModel = viewModel()) {
    val apps by model.apps.collectAsState()
    val loading by model.loading.collectAsState()
    val error by model.error.collectAsState()
    val query by model.query.collectAsState()
    val system by model.system.collectAsState()
    val sort by model.sort.collectAsState()
    val shown = apps.filter { it.system == system && (it.label.contains(query, true) || it.packageName.contains(query, true)) }.let { items -> when (sort) {
        "name" -> items.sortedBy { it.label.lowercase() }; "used" -> items.sortedByDescending { it.lastUsedMs }; else -> items.sortedByDescending { it.appBytes + it.dataBytes + it.cacheBytes }
    } }
    LifecycleResumeEffect(Unit) { model.refresh(); onPauseOrDispose {} }
    LocationScaffold("Apps", "${shown.size} installed apps", { app.navigator.back() }, actions = { RoundAction("refresh", "Refresh installed apps", { model.refresh() }) }, chips = {
        Column {
            OutlinedTextField(query, { model.query.value = it }, Modifier.fillMaxWidth(), label = { Text("Search installed apps") }, singleLine = true)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                ChoiceChip("User", !system, { model.system.value = false }); ChoiceChip("System updates", system, { model.system.value = true })
                listOf("size" to "Size", "name" to "Name", "used" to "Last used").forEach { (key, label) -> ChoiceChip(label, sort == key, { model.sort.value = key }) }
            }
        }
    }) {
        if (!AppServices.apps.hasUsageAccess()) item { Box(Modifier.padding(20.dp)) { GroupCard { Text("Allow Usage access to see data, cache sizes and last use.", style = PandoraType.body); TextButton({ app.holdExternalLock = true; AppServices.apps.openUsageAccessSettings() }) { Text("Allow Usage access") } } } }
        if (loading) item { LinearProgressIndicator(Modifier.fillMaxWidth()) }
        if (error.isNotBlank()) item { StatusMessage("Couldn't read apps", error, "apk", "Try again", { model.refresh() }) }
        if (shown.isEmpty() && !loading) item { StatusMessage("No apps found", "Try another name or app group.", "apk") }
        items(shown, key = { it.packageName }) { installed -> InstalledAppRow(installed) { app.navigator.open(Destination("appDetail", installed.packageName)) } }
    }
}
