package pandora.fashmuyhee.dev.features.tools

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*

/** Restorable trash listing with real retention, removal and restore operations. */
internal class TrashViewModel : ViewModel() {
    val items = MutableStateFlow<List<TrashItem>>(emptyList())
    val loading = MutableStateFlow(true)
    val error = MutableStateFlow("")
    init { viewModelScope.launch { AppServices.files.revision.collect { refresh() } } }
    private suspend fun refresh() {
        loading.value = true
        try { items.value = withContext(Dispatchers.IO) { AppServices.trash.purge(); AppServices.trash.list() }; error.value = "" }
        catch (e: Exception) { error.value = e.message ?: "Couldn't read Trash" }
        finally { loading.value = false }
    }
    fun restore(targets: List<TrashItem>, app: AppViewModel) = viewModelScope.launch {
        try { withContext(Dispatchers.IO) { targets.forEach { AppServices.trash.restore(it) } }; app.message("Restored ${plural(targets.size, "item")}"); AppServices.files.changed(); refresh() }
        catch (e: Exception) { app.message(e.message ?: "Couldn't restore selected items"); refresh() }
    }
    fun delete(targets: List<TrashItem>, app: AppViewModel) = viewModelScope.launch {
        try { withContext(Dispatchers.IO) { AppServices.trash.delete(targets) }; app.message("Deleted ${plural(targets.size, "item")} permanently"); AppServices.files.changed(); refresh() }
        catch (e: Exception) { app.message(e.message ?: "Couldn't delete selected items"); refresh() }
    }
}
