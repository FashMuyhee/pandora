package pandora.fashmuyhee.dev.features.settings

import android.content.Context
import android.net.Uri
import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.formatBytes
import pandora.fashmuyhee.dev.services.CacheUsage
import java.io.File
import java.text.SimpleDateFormat
import java.util.*

/** File/cache and backup side effects, kept out of settings UI composition. */
internal class SettingsViewModel : ViewModel() {
    /** Thumbnail cache size and file count; null while measuring. */
    val cache = MutableStateFlow<CacheUsage?>(null)
    /** Bytes freed by the last Clear, or null before one. */
    val freed = MutableStateFlow<Double?>(null)
    /** Items and bytes waiting in Trash; null while counting. */
    val trash = MutableStateFlow<Pair<Int, Long>?>(null)
    /** True while the cache is being cleared. */
    val busy = MutableStateFlow(false)
    init { refreshCache(); refreshTrash() }
    /** Measures the thumbnail cache again. */
    fun refreshCache() = viewModelScope.launch { cache.value = AppServices.storage.thumbnailCache().await() }
    /** Counts the items in Trash across volumes off the main thread. */
    fun refreshTrash() = viewModelScope.launch { trash.value = withContext(Dispatchers.IO) { AppServices.trash.list().let { it.size to it.sumOf { item -> item.size } } } }
    /** Clears generated previews and reports how much space came back. */
    fun clearCache(app: AppViewModel) = viewModelScope.launch {
        busy.value = true
        try { val bytes = AppServices.storage.clearThumbnailCache().await(); freed.value = bytes; cache.value = CacheUsage(0.0, 0.0); app.message("Cleared ${formatBytes(bytes)}") }
        catch (e: Exception) { app.message(e.message ?: "Couldn't clear previews") }
        finally { busy.value = false }
    }
    /** Writes the unchanged settings backup format to shared Download storage. */
    fun exportBackup(app: AppViewModel) = viewModelScope.launch {
        busy.value = true
        try {
            val date = SimpleDateFormat("yyyyMMdd", Locale.ROOT).format(Date())
            val path = "${AppServices.files.root}/Download/pandora-settings-$date.json"
            check(AppServices.storage.writeTextFile(path, AppServices.settings.exportBackup()).await()) { "Couldn't write the backup" }
            AppServices.settings.put("settings.backupAt", System.currentTimeMillis()); app.message("Saved to Download/pandora-settings-$date.json")
        } catch (e: Exception) { app.message(e.message ?: "Couldn't back up settings") }
        finally { busy.value = false }
    }
    /** Parses a user-picked backup and applies validated settings without touching vault keys. */
    fun importBackup(context: Context, uri: Uri, app: AppViewModel) = viewModelScope.launch {
        busy.value = true
        try {
            val count = withContext(Dispatchers.IO) {
                val text = context.contentResolver.openInputStream(uri)?.bufferedReader()?.use { it.readText() } ?: error("Couldn't read this file")
                AppServices.settings.restoreBackup(text)
            }
            app.message("Restored $count settings")
        } catch (e: Exception) { app.message(e.message ?: "This isn't a valid Pandora backup") }
        finally { busy.value = false }
    }
    /** Status under "Export logs", and whether the last export succeeded (true), failed (false) or has not run (null). */
    val logs = MutableStateFlow<Pair<String, Boolean?>>("Diagnostics from this session, saved to Download" to null)
    /** Saves this process's diagnostics to Download and reports where they went. */
    fun exportLogs(app: AppViewModel) = viewModelScope.launch {
        val name = "pandora-logs-${System.currentTimeMillis()}.txt"
        val ok = AppServices.storage.exportLogs("${AppServices.files.root}/Download/$name").await() >= 0
        logs.value = if (ok) "Saved $name in Download" to true else "Couldn't export logs" to false
        app.message(if (ok) "Logs saved to Download" else "Couldn't export logs")
    }
}
