package pandora.fashmuyhee.dev.features.vault

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.services.UnlockResult

/** Enforces the existing app-lock delay and closes decrypted vault caches when leaving. */
internal class LockViewModel : ViewModel() {
    val locked = MutableStateFlow(AppServices.settings.obj("settings.security").optBoolean("appLock") && AppServices.vault.status().ready)
    val error = MutableStateFlow("")
    val busy = MutableStateFlow(false)
    private var leftAt = 0L
    private var lockJob: Job? = null
    private val delayMs get() = listOf(0L, 60_000L, 300_000L, 900_000L).getOrElse(AppServices.settings.obj("settings.security").optInt("lockAfter")) { 0L }
    /** Records a real departure while leaving owned Android choosers exempt. */
    fun background(held: Boolean) {
        if (held) return
        leftAt = System.currentTimeMillis()
        lockJob?.cancel()
        lockJob = viewModelScope.launch { delay(delayMs); lockVault() }
    }
    /** Locks before the resumed app renders whenever the saved delay has elapsed. */
    fun foreground(app: AppViewModel) {
        lockJob?.cancel()
        if (!app.holdExternalLock && leftAt > 0 && System.currentTimeMillis() - leftAt >= delayMs) {
            if (AppServices.settings.obj("settings.security").optBoolean("appLock") && AppServices.vault.status().ready) locked.value = true
            viewModelScope.launch(Dispatchers.IO) { lockVault() }
        }
        app.holdExternalLock = false; leftAt = 0
    }
    /** Checks the device-bound passcode wrapper and its persisted rate limit. */
    fun unlock(pin: String) = viewModelScope.launch {
        busy.value = true; error.value = ""
        try {
            val result = AppServices.vault.verifyPasscode(pin).await()
            if (result == UnlockResult.OK) locked.value = false
            else error.value = when (result) { UnlockResult.BLOCKED -> "Too many attempts. Try again after the waiting period."; UnlockResult.NOTREADY -> "Use your recovery phrase to reset the passcode."; else -> "Incorrect passcode" }
        } catch (e: Exception) { error.value = e.message ?: "Couldn't verify passcode" }
        finally { busy.value = false }
    }
    fun biometric() = viewModelScope.launch { if (AppServices.vault.authenticate("Unlock Pandora").await()) locked.value = false }
    private fun lockVault() { runCatching { AppServices.vault.lock() } }
}
