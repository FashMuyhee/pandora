package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.*
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.R
import pandora.fashmuyhee.dev.ui.*

/** About: version, what's new, privacy, exporting logs and open-source licences. */
@Composable internal fun AboutScreen(app: AppViewModel, model: SettingsViewModel = viewModel()) {
    val c = LocalPandoraColors.current
    val logs by model.logs.collectAsState()
    var section by remember { mutableStateOf("") }
    var license by remember { mutableIntStateOf(-1) }
    val version = "${BuildConfig.VERSION_NAME} (${BuildConfig.VERSION_CODE}) · Android"
    PageScaffold("About", onBack = { app.navigator.back() }, parent = "Settings") {
        item {
            Column(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                Image(painterResource(R.drawable.pandora_brand), null, Modifier.size(72.dp).clip(RoundedCornerShape(20.dp)))
                Text("Pandora", Modifier.semantics { heading() }, style = PandoraType.large)
                Text(version, style = PandoraType.code, color = c.secondary)
                Text(ABOUT_TAGLINE, style = PandoraType.subhead, color = c.tertiary)
            }
        }
        item { GroupCard(padded = false) {
            ExpandRow("What's new", section == "new", { section = if (section == "new") "" else "new" }, version, "refresh") { BulletList(whatsNew) }
            ExpandRow("Privacy", section == "privacy", { section = if (section == "privacy") "" else "privacy" }, "No analytics, no ads, no account", "shield") { BulletList(privacyPoints) }
            PillActionRow("document", "Export logs", logs.first, if (logs.second == true) "Saved" else "Export", { model.exportLogs(app) }, error = logs.second == false, done = logs.second == true, last = true)
        } }
        item { SettingsSection("Open-source licenses") { GroupCard(padded = false) {
            licenses.forEachIndexed { i, item ->
                ExpandRow(item.name, license == i, { license = if (license == i) -1 else i }, trailing = item.id, last = i == licenses.lastIndex) {
                    Text(licenseTerms[item.id] ?: "See the library's own licence file.", style = PandoraType.caption.copy(lineHeight = 17.sp), color = c.tertiary)
                }
            }
        } } }
    }
}
