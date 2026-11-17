package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Existing app-lock, screenshot and vault credential controls, protected by vault authentication. */
@Composable internal fun SecurityScreen(app: AppViewModel) {
    val revision by app.settings.revision.collectAsState()
    val settings = remember(revision) { app.settings.obj("settings.security") }
    val status = AppServices.vault.status()
    PageScaffold("Security & vault", "Your private files stay private", { app.navigator.back() }) {
        item { GroupCard {
            SwitchSetting("App lock", "Use your vault passcode or fingerprint", settings.optBoolean("appLock"), { enabled ->
                if (enabled && !status.ready) app.navigator.open(Destination("vault"))
                else if (!enabled && settings.optBoolean("appLock")) app.navigator.open(Destination("vault", extra = "disableAppLock"))
                else app.settings.update("settings.security", "appLock", enabled)
            })
            Text("Lock after leaving", style = PandoraType.headline)
            Row(Modifier.horizontalScroll(rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(6.dp)) { listOf("Instantly", "1 min", "5 min", "15 min").forEachIndexed { index, label -> ChoiceChip(label, settings.optInt("lockAfter") == index, { app.settings.update("settings.security", "lockAfter", index) }) } }
            SwitchSetting("Block screenshots", "Also hides Pandora's preview in Recents", settings.optBoolean("blockScreenshots"), { app.settings.update("settings.security", "blockScreenshots", it) })
        } }
        item { GroupCard {
            ActionRow("Change passcode", "Six digits, protected on this device", "lock", { app.navigator.open(Destination("vault", extra = "change")) })
            ActionRow("Fingerprint unlock", if (status.biometricEnabled) "Enabled" else "Off", "fingerprint", { app.navigator.open(Destination("vault", extra = "biometric")) })
            ActionRow("Recovery phrase", "24 words to recover access to your vault", "restore", { app.navigator.open(Destination("vault", extra = "recovery")) })
        } }
    }
}
