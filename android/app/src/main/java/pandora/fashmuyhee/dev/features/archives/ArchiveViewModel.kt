package pandora.fashmuyhee.dev.features.archives

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.services.*
import java.io.File

/** Archive browser state, including password errors and the current inner folder. */
internal data class ArchiveUi(val info: ArchiveInfo? = null, val loading: Boolean = true, val error: String = "", val prefix: String = "", val selected: Set<String> = emptySet())
/** Reads archives through the existing validated ZIP/7z/tar codecs and retains passwords only in memory. */
internal class ArchiveViewModel(val path: String) : ViewModel() {
    val state = MutableStateFlow(ArchiveUi())
    private var password = passwords[path] ?: ""
    init { inspect(password, false) }
    fun inspect(value: String, remember: Boolean) = viewModelScope.launch {
        state.value = state.value.copy(loading = true, error = "")
        try {
            val info = AppServices.archives.inspect(path, value).await()
            if (info.status == ArchiveStatus.OK) { password = value; if (remember) passwords[path] = value }
            state.value = state.value.copy(info = info, loading = false)
        } catch (e: Exception) { state.value = state.value.copy(loading = false, error = e.message ?: "Couldn't open this archive") }
    }
    fun open(prefix: String) { state.value = state.value.copy(prefix = prefix, selected = emptySet()) }
    fun parent(): Boolean {
        if (state.value.prefix.isBlank()) return false
        open(state.value.prefix.trimEnd('/').substringBeforeLast('/', "").let { if (it.isBlank()) "" else "$it/" }); return true
    }
    fun select(path: String) { state.value = state.value.copy(selected = if (path in state.value.selected) state.value.selected - path else state.value.selected + path) }
    /** Starts extraction using only the reviewed paths and the successfully tested password. */
    fun extract(parent: String, folder: String, policy: ConflictPolicy, app: AppViewModel) {
        val id = AppServices.archives.startExtract(ExtractSpec(path, password, parent, folder, state.value.selected.toTypedArray(), policy))
        app.showSheet("task", folder = id)
    }
    companion object { private val passwords = mutableMapOf<String, String>() }
}
