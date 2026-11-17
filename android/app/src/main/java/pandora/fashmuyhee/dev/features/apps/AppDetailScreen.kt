package pandora.fashmuyhee.dev.features.apps

import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Installed app details and existing backup/share/uninstall/system-settings actions. */
@Composable internal fun AppDetailScreen(pkg: String, app: AppViewModel, model: AppsViewModel = viewModel()) {
    val apps by model.apps.collectAsState()
    val loading by model.loading.collectAsState()
    val installed = apps.find { it.packageName == pkg }
    LifecycleResumeEffect(pkg) { model.refresh(); onPauseOrDispose {} }
    PageScaffold(installed?.label ?: "App details", pkg, { app.navigator.back() }) {
        if (installed == null) item { if (loading) CircularProgressIndicator() else StatusMessage("App no longer installed", "This app may have been uninstalled.", "apk") }
        else {
            item { GroupCard {
                Text("Version ${installed.versionName} (${installed.versionCode.toLong()})", style = PandoraType.headline)
                Text("Installed ${formatDate(installed.installedMs.toLong())}", style = PandoraType.caption)
                Text("Updated ${formatDate(installed.updatedMs.toLong())}", style = PandoraType.caption)
                Text("Minimum Android API ${installed.minSdk.toInt()} · Target API ${installed.targetSdk.toInt()}", style = PandoraType.caption)
                Text("${installed.splitCount.toInt()} split APKs", style = PandoraType.caption)
            } }
            item { GroupCard {
                SectionHeading("Storage")
                Text("App ${formatBytes(installed.appBytes)}", style = PandoraType.body)
                Text(if (installed.sizesKnown) "Data ${formatBytes(installed.dataBytes)} · Cache ${formatBytes(installed.cacheBytes)}" else "Allow Usage access to read data and cache sizes.", style = PandoraType.body)
                if (installed.lastUsedMs > 0) Text("Last used ${formatDate(installed.lastUsedMs.toLong())}", style = PandoraType.caption)
                ActionRow("Clear cache in Android", "Android controls other apps' caches", "settings", { app.external { AppServices.apps.openAppSettings(pkg) } })
            } }
            item { GroupCard {
                ActionRow("Open app", icon = "openWith", onClick = { app.external { AppServices.storage.launchApp(pkg) } })
                ActionRow("Backup APK", "Backups/APKs", "download", { model.backup(pkg, app) })
                ActionRow("Share APK", icon = "share", onClick = { model.share(pkg, app) })
                ActionRow("App info", icon = "info", onClick = { app.external { AppServices.apps.openAppSettings(pkg) } })
                ActionRow("Uninstall", "Android will ask for confirmation", "trash", { app.external { AppServices.apps.uninstall(pkg) } }, danger = true)
            } }
        }
    }
}
