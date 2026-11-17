package pandora.fashmuyhee.dev.features.settings

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatDate
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** "Lock after leaving" choices and the wording of each in the note. */
private val lockAfter = listOf("Instantly" to "right away", "1 min" to "after 1 minute", "5 min" to "after 5 minutes", "15 min" to "after 15 minutes")

/** Security & vault: protection status, app lock, screenshots and the vault's passcode and phrase. */
@Composable internal fun SecurityScreen(app: AppViewModel) {
    val c = LocalPandoraColors.current
    val revision by app.settings.revision.collectAsState()
    val settings = remember(revision) { app.settings.obj("settings.security") }
    val status = remember(revision) { AppServices.vault.status() }
    val hasVault = status.exists && status.ready
    val appLock = settings.optBoolean("appLock") && hasVault
    val blocked = settings.optBoolean("blockScreenshots")
    val after = settings.optInt("lockAfter").coerceIn(0, lockAfter.lastIndex)
    val vaultState = if (!status.exists) "no vault" else if (status.unlocked) "vault open" else "vault locked"
    fun vault(extra: String = "") = app.navigator.open(Destination("vault", extra = extra))
    PageScaffold("Security & vault", onBack = { app.navigator.back() }, parent = "Settings") {
        item { SecurityHero(appLock, blocked, vaultState) }
        item { SettingsSection("App lock") { GroupCard(padded = false) {
            SwitchSetting("App lock", if (hasVault) "Ask to unlock when Pandora opens" else "Uses the vault passcode: create the vault first", appLock, { enabled ->
                if (enabled && !hasVault) vault() else if (!enabled && appLock) vault("disableAppLock") else app.settings.update("settings.security", "appLock", enabled)
            })
            if (status.biometricAvailable) SwitchSetting("Unlock with fingerprint", "Passcode still works as backup", status.biometricEnabled, { vault("biometric") })
            SegmentSetting("Lock after leaving", lockAfter.map { it.first }, after, { app.settings.update("settings.security", "lockAfter", it) },
                note = "Locks ${lockAfter[after].second} · app lock and vault")
            SwitchSetting("Block screenshots", "Also hides Pandora in Recents", blocked, { app.settings.update("settings.security", "blockScreenshots", it) }, last = true)
        } } }
        item { SettingsSection("Vault") {
            GroupCard(padded = false) {
                SettingsRow("vault", if (status.exists) "Open vault" else "Create vault", if (status.exists) "AES-256 · ${vaultState.removePrefix("vault ")}" else "Private, encrypted files", { vault() }, last = !hasVault)
                if (hasVault) {
                    SettingsRow("lock", "Change vault passcode", if (status.passcodeChangedMs > 0) "Last changed ${formatDate(status.passcodeChangedMs.toLong())}" else "Six digits", { vault("change") })
                    SettingsRow("document", "Recovery phrase", if (status.phraseShownMs > 0) "24 words · shown ${formatDate(status.phraseShownMs.toLong())}" else "24 words · keep offline", { vault("recovery") })
                    SettingsRow("trash", "Delete vault", "Restore or shred its files, then remove it", { vault("delete") }, last = true)
                }
            }
            Text("If you forget the passcode and lose the recovery phrase, vault files cannot be opened. Not by us, not by anyone.",
                Modifier.padding(top = 10.dp), style = PandoraType.caption.copy(lineHeight = 17.sp), color = c.tertiary)
        } }
    }
}
