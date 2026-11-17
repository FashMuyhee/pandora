package pandora.fashmuyhee.dev.features.apps

import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatDate
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** One installed app: storage split, backup, open, settings and uninstall, then its dates and target SDK. */
@Composable internal fun AppDetailScreen(pkg: String, app: AppViewModel, model: AppsViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val apps by model.apps.collectAsState()
    val loading by model.loading.collectAsState()
    val installed = apps.find { it.packageName == pkg }
    val icon by produceState("", pkg) { value = AppServices.apps.appIcon(pkg).await() }
    LifecycleResumeEffect(pkg) { model.refresh(); onPauseOrDispose {} }
    fun settings() = app.external { AppServices.apps.openAppSettings(pkg) }
    PageScaffold("", onBack = { app.navigator.back() }, gap = 12.dp, actions = { if (installed != null) RoundAction("share", "Share APK", { model.share(pkg, app) }) }) {
        if (installed == null) { item { if (loading) Text("Reading app details…", style = PandoraType.callout, color = c.tertiary) else StatusMessage("App no longer installed", "This app may have been uninstalled.", "apk") }; return@PageScaffold }
        item { Row(Modifier.padding(top = 8.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp)) {
            if (icon.isNotBlank()) AsyncImage(File(icon), null, Modifier.size(64.dp), contentScale = ContentScale.Fit) else IconWell("apps", 64.dp, 18.dp, c.raised, c.secondary)
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(installed.label, Modifier.semantics { heading() }, style = PandoraType.large.copy(fontSize = 28.sp, lineHeight = 32.sp, letterSpacing = (-1).sp), maxLines = 2)
                Text("${installed.packageName}${if (installed.versionName.isNotBlank()) " · v${installed.versionName}" else ""}", style = PandoraType.code, color = c.secondary, maxLines = 1)
            }
        } }
        item { AppStorageCard(installed, ::settings) }
        item { GroupCard(padded = false) {
            ListRow("Backup APK", if (installed.splitCount > 0) "Saves all split APKs as one .apks file" else "Saves the APK to Backups / APKs", leading = { PandoraIcon("download") }, onClick = { model.backup(pkg, app) }, minHeight = 62.dp)
            ListRow("Open app", leading = { PandoraIcon("openWith") }, chevron = true, onClick = { app.external { AppServices.storage.launchApp(pkg) } })
            ListRow("App info in Android settings", leading = { PandoraIcon("info") }, chevron = true, onClick = ::settings)
            ListRow("Uninstall", leading = { PandoraIcon("trash", color = c.danger) }, onClick = { app.external { AppServices.apps.uninstall(pkg) } }, danger = true, last = true)
        } }
        item { Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Installed" to formatDate(installed.installedMs.toLong()), "Updated" to formatDate(installed.updatedMs.toLong()), "Target SDK" to installed.targetSdk.toInt().toString()).forEach { (label, value) ->
                Column(Modifier.weight(1f).semantics(mergeDescendants = true) {}, verticalArrangement = Arrangement.spacedBy(2.dp)) { Text(label, style = PandoraType.micro, color = c.tertiary); Text(value, style = PandoraType.code) }
            }
        } }
    }
}
