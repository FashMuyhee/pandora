package pandora.fashmuyhee.dev.features.vault

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.services.*
import pandora.fashmuyhee.dev.files.plural

/** Native vault state: credentials and decrypted keys stay in service memory, never saved navigation. */
internal data class VaultUi(val stage: String = "unlock", val items: List<VaultItem> = emptyList(), val words: List<String> = emptyList(), val busy: Boolean = false, val error: String = "", val filter: String = "All", val selected: Set<String> = emptySet(), val biometric: Boolean = false, val progress: VaultProgress? = null)

/** Visible title and completion fraction for an encrypted file transfer. */
internal data class VaultProgress(val title: String, val fraction: Float)

/** Preserves vault setup, recovery, biometric unlock and encrypted-file operations. */
internal class VaultViewModel(private val mode: String) : ViewModel() {
    val state = MutableStateFlow(VaultUi())
    private var firstPin = ""
    private var oldPin = ""
    private var recoveryWords = emptyList<String>()
    init { resume() }
    /** Revalidates the session after background locking before showing cached file names. */
    fun resume() {
        val status = AppServices.vault.status()
        val stage = when {
            mode == "reset" -> "recover"
            !status.exists -> "setup"
            !status.ready -> "recover"
            status.unlocked && mode.isBlank() -> "browser"
            else -> "unlock"
        }
        if (state.value.stage !in setOf("phrase", "confirm", "newPin", "newConfirm", "recoverPin", "recoverConfirm")) state.value = if (stage == "browser") state.value.copy(stage = stage, biometric = status.biometricEnabled) else VaultUi(stage = stage, biometric = status.biometricEnabled, busy = state.value.busy)
        if (stage == "browser") work { load() }
    }
    fun filter(value: String) { state.value = state.value.copy(filter = value, selected = emptySet()) }
    fun select(id: String) { state.value = state.value.copy(selected = if (id in state.value.selected) state.value.selected - id else state.value.selected + id) }
    fun clearSelection() { state.value = state.value.copy(selected = emptySet()) }
    /** Clears a shown error once the person edits what caused it. */
    fun clearError() { state.value = state.value.copy(error = "") }
    fun forgot() { state.value = state.value.copy(stage = "recover", error = "") }
    fun recovery(phrase: String) {
        val words = parsePhrase(phrase)
        if (words.size != PHRASE_LENGTH) { state.value = state.value.copy(error = "Enter all 24 recovery words in order."); return }
        recoveryWords = words; state.value = state.value.copy(stage = "recoverPin", error = "")
    }
    /** Confirms new passcodes before changing any encrypted key wrapper. */
    fun submit(pin: String, app: AppViewModel, onRecovered: () -> Unit = {}) {
        if (!pin.matches(Regex("\\d{6}"))) { state.value = state.value.copy(error = "Enter six digits."); return }
        when (state.value.stage) {
            "setup", "newPin", "recoverPin" -> {
                firstPin = pin
                state.value = state.value.copy(stage = when (state.value.stage) { "setup" -> "confirm"; "newPin" -> "newConfirm"; else -> "recoverConfirm" }, error = "")
            }
            "confirm", "newConfirm", "recoverConfirm" -> {
                if (pin != firstPin && state.value.stage == "newConfirm") { firstPin = ""; state.value = state.value.copy(stage = "newPin", error = "Those didn't match. Choose the new passcode again."); return }
                if (pin != firstPin) { state.value = state.value.copy(error = "Passcodes don't match. Try again."); return }
                work {
                    when (state.value.stage) {
                        "confirm" -> { val words = AppServices.vault.create(pin, false).await(); state.value = state.value.copy(stage = "phrase", words = words.toList()) }
                        "newConfirm" -> { check(AppServices.vault.changePasscode(oldPin, pin).await() == UnlockResult.OK) { "Couldn't change passcode" }; oldPin = ""; app.message("Passcode changed"); app.navigator.back() }
                        else -> { check(AppServices.vault.recover(recoveryWords.toTypedArray(), pin).await()) { "The recovery phrase didn't match this vault" }; recoveryWords = emptyList(); onRecovered(); state.value = state.value.copy(stage = "browser"); load() }
                    }
                    firstPin = ""
                }
            }
            else -> work {
                val result = AppServices.vault.unlockWithPasscode(pin).await()
                require(result == UnlockResult.OK) { attemptMessage(result, AppServices.vault.status().failedAttempts.toInt()) }
                oldPin = pin
                afterUnlock(app)
            }
        }
    }
    /** Creates the vault with a six-digit passcode (and fingerprint when chosen), then shows its recovery phrase. */
    fun create(pin: String, biometric: Boolean) = work {
        require(pin.matches(Regex("\\d{6}"))) { "Enter six digits." }
        val words = AppServices.vault.create(pin, biometric).await()
        state.value = state.value.copy(stage = "phrase", words = words.toList(), biometric = biometric)
    }
    /** Returns from choosing a new passcode to the recovery words, keeping nothing typed. */
    fun backToPhrase() { recoveryWords = emptyList(); state.value = state.value.copy(stage = "recover", error = "") }

    /**
     * Opens the vault with the recovery words and a new passcode, as the original restore flow did.
     * Wrong words send the person back to the phrase with an explanation.
     */
    fun restore(pin: String, onRecovered: () -> Unit) = work {
        val ok = runCatching { AppServices.vault.recover(recoveryWords.toTypedArray(), pin).await() }.getOrDefault(false)
        recoveryWords = emptyList()
        if (!ok) { state.value = state.value.copy(stage = "recover", error = "Those words don't open this vault. Check each word and its order."); return@work }
        onRecovered(); state.value = state.value.copy(stage = "browser"); load()
    }
    fun biometric(app: AppViewModel) = work { if (AppServices.vault.unlockWithBiometric("Unlock vault").await()) afterUnlock(app) }
    private suspend fun afterUnlock(app: AppViewModel) {
        when (mode) {
            "change" -> state.value = state.value.copy(stage = "newPin")
            "recovery" -> state.value = state.value.copy(stage = "phrase", words = AppServices.vault.recoveryPhrase().await().toList())
            "biometric" -> { val enabled = !AppServices.vault.status().biometricEnabled; check(AppServices.vault.setBiometric(enabled).await()) { "Fingerprint unlock wasn't changed" }; app.message(if (enabled) "Fingerprint unlock enabled" else "Fingerprint unlock disabled"); app.navigator.back() }
            "delete" -> { state.value = state.value.copy(stage = "delete"); load() }
            "disableAppLock" -> { AppServices.settings.update("settings.security", "appLock", false); app.navigator.back() }
            else -> { state.value = state.value.copy(stage = "browser"); load() }
        }
    }
    /**
     * Deletes the vault. With [restore], every file is first decrypted back into the folder it came
     * from (Download when that folder is gone), under a free name so nothing is overwritten; otherwise
     * the files are shredded. App lock uses the vault passcode, so it is turned off too.
     */
    fun deleteVault(restore: Boolean, app: AppViewModel) = work {
        val ids = AppServices.vault.list().await().map { it.id }
        if (ids.isNotEmpty()) {
            if (restore) waitTask(AppServices.vault.startExport(ids.toTypedArray(), ""), "Restoring files") else AppServices.vault.remove(ids.toTypedArray()).await()
        }
        check(AppServices.vault.list().await().isEmpty()) { "Some files are still in the vault, so it wasn't deleted" }
        check(AppServices.vault.destroy().await()) { "Couldn't delete the vault" }
        AppServices.settings.update("settings.security", "appLock", false)
        AppServices.files.changed()
        state.value = VaultUi(stage = "setup")
        app.message(when { ids.isEmpty() -> "Vault deleted"; restore -> "Vault deleted · ${pandora.fashmuyhee.dev.files.plural(ids.size, "file")} restored"; else -> "Vault deleted · ${pandora.fashmuyhee.dev.files.plural(ids.size, "file")} shredded" })
        app.navigator.back()
    }
    fun savedPhrase(app: AppViewModel) { state.value = state.value.copy(words = emptyList(), stage = "browser"); if (mode == "recovery") app.navigator.back() else work { load() } }
    private suspend fun load() {
        val items = AppServices.vault.list().await().toList()
        if (AppServices.vault.status().unlocked) state.value = state.value.copy(items = items)
    }
    fun lock() { AppServices.vault.lock(); state.value = VaultUi(stage = "unlock", biometric = AppServices.vault.status().biometricEnabled) }
    /** Encrypts files, then refreshes the index and vault even when an import stops partway through. */
    fun importFiles(paths: List<String>, app: AppViewModel) = work {
        try {
            waitTask(AppServices.vault.startImport(paths.toTypedArray()), "Encrypting ${plural(paths.size, "file")}")
            app.message("Files moved into Vault")
        } finally {
            paths.filter { !java.io.File(it).exists() }.forEach { AppServices.settings.remap(it, null) }
            AppServices.storage.scanPaths(paths.toTypedArray())
            refreshAfterTransfer()
        }
    }
    fun open(item: VaultItem, app: AppViewModel) = work {
        val path = AppServices.vault.openCopy(item.id).await()
        check(path.isNotBlank()) { "Couldn't decrypt this file" }
        app.open(pandora.fashmuyhee.dev.files.fileItem(java.io.File(path)))
    }
    fun share(app: AppViewModel) = work {
        val paths = state.value.selected.map { AppServices.vault.openCopy(it).await() }.filter { it.isNotBlank() }
        withContext(Dispatchers.Main) { app.external { AppServices.storage.shareFiles(paths.toTypedArray()) } }
    }
    /** Restores the selected files to their original folders, using Downloads for private imports. */
    fun export(app: AppViewModel) = work {
        val selected = state.value.selected
        state.value = state.value.copy(selected = emptySet())
        try {
            waitTask(AppServices.vault.startExport(selected.toTypedArray(), ""), "Decrypting ${plural(selected.size, "file")}")
            app.message("Moved out of Vault")
        } finally {
            refreshAfterTransfer()
        }
    }

    private suspend fun refreshAfterTransfer() {
        AppServices.files.changed()
        if (AppServices.vault.status().unlocked) {
            state.value = state.value.copy(items = AppServices.vault.list().await().toList())
        }
    }
    fun shred(app: AppViewModel) = work {
        AppServices.vault.remove(state.value.selected.toTypedArray()).await()
        state.value = state.value.copy(items = AppServices.vault.list().await().toList(), selected = emptySet()); app.message("Files removed from Vault")
    }
    private suspend fun waitTask(id: String, title: String) {
        state.value = state.value.copy(progress = VaultProgress(title, 0f))
        while (true) {
            val task = AppServices.archives.getTask(id) ?: error("Operation is no longer available")
            if (task.state != TaskState.RUNNING) { check(task.state == TaskState.DONE) { task.error.ifBlank { "Operation cancelled" } }; break }
            val fraction = when {
                task.bytesTotal > 0 -> task.bytesDone / task.bytesTotal
                task.entriesTotal > 0 -> task.entriesDone / task.entriesTotal
                else -> 0.0
            }
            state.value = state.value.copy(progress = VaultProgress(title, fraction.toFloat().coerceIn(0f, 1f)))
            delay(200)
        }
    }
    private fun work(block: suspend () -> Unit) = viewModelScope.launch {
        if (state.value.busy) return@launch
        state.value = state.value.copy(busy = true, error = "")
        try { block() } catch (e: CancellationException) { throw e } catch (e: Exception) { state.value = state.value.copy(error = e.message ?: "Couldn't access the vault") }
        finally { state.value = state.value.copy(busy = false, progress = null) }
    }
}
