package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.services.*

/** Reads an APK's manifest, signing identity, permissions and installed-version comparison. */
internal class ApkViewModel(private val path: String) : ViewModel() {
    val info = MutableStateFlow<ApkInfo?>(null)
    val error = MutableStateFlow("")
    val extracting = MutableStateFlow(false)
    val bytes = MutableStateFlow(0L)
    fun refresh() = viewModelScope.launch { try { bytes.value = withContext(Dispatchers.IO) { java.io.File(path).length() }; info.value = AppServices.storage.apkInfo(path).await() } catch (e: CancellationException) { throw e } catch (e: Exception) { error.value = e.message ?: "Couldn't inspect APK" } }
    fun install(app: AppViewModel) {
        app.holdExternalLock = true
        when (AppServices.storage.installApk(path)) { ApkInstallResult.NEEDSPERMISSION -> app.message("Allow Install unknown apps for Pandora, then tap Install again."); ApkInstallResult.FAILED -> app.message("No package installer is available"); else -> Unit }
    }
    fun extract(app: AppViewModel) = viewModelScope.launch {
        extracting.value = true
        try {
            val metadata = info.value ?: return@launch
            val folder = "${metadata.label}-${metadata.versionName}".replace(Regex("[/\\\\:*?\"<>|]"), "-")
            val out = AppServices.storage.extractZip(path, "${AppServices.files.root}/Download", folder).await()
            check(out.isNotBlank()) { "Couldn't extract APK" }; app.message("Extracted to $out"); AppServices.files.changed()
        } catch (e: Exception) { app.message(e.message ?: "Couldn't extract APK") }
        finally { extracting.value = false }
    }
}
