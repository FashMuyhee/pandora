package pandora.fashmuyhee.dev.features.apps

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.services.InstalledApp

/** Installed-app list with Android's actual storage/use metadata and APK backup actions. */
internal class AppsViewModel : ViewModel() {
    val apps = MutableStateFlow<List<InstalledApp>>(emptyList())
    val loading = MutableStateFlow(true)
    val error = MutableStateFlow("")
    val query = MutableStateFlow("")
    val system = MutableStateFlow(false)
    val sort = MutableStateFlow("size")
    fun refresh() = viewModelScope.launch {
        loading.value = true; error.value = ""
        try { apps.value = AppServices.apps.listApps().await().toList() }
        catch (e: Exception) { error.value = e.message ?: "Couldn't read installed apps" }
        finally { loading.value = false }
    }
    fun backup(pkg: String, app: AppViewModel) = viewModelScope.launch {
        try {
            val output = AppServices.apps.backupApk(pkg, "${AppServices.files.root}/Backups/APKs").await()
            check(output.isNotBlank()) { "Couldn't back up this app" }; AppServices.files.changed(); app.message("APK saved to Backups/APKs")
        } catch (e: Exception) { app.message(e.message ?: "Couldn't back up APK") }
    }
    fun share(pkg: String, app: AppViewModel) = viewModelScope.launch { app.holdExternalLock = true; if (!AppServices.apps.shareApk(pkg).await()) app.message("Couldn't share APK") }
}
