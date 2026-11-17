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
    private var keep = ArchivePasswords.remembered(path).isNotEmpty()
    init { inspect(ArchivePasswords.remembered(path), keep) }

    /**
     * Reads the listing with [value]. A working password goes into the shared store so the Extract
     * sheet can use it; without [remember] it is forgotten again when the browser closes.
     */
    fun inspect(value: String, remember: Boolean) = viewModelScope.launch {
        state.value = state.value.copy(loading = true, error = "")
        try {
            val info = AppServices.archives.inspect(path, value).await()
            if (info.status == ArchiveStatus.OK && value.isNotEmpty()) { ArchivePasswords.remember(path, value); keep = keep || remember }
            state.value = state.value.copy(info = info, loading = false)
        } catch (e: Exception) { state.value = state.value.copy(loading = false, error = e.message ?: "Couldn't open this archive") }
    }
    fun open(prefix: String) { state.value = state.value.copy(prefix = prefix, selected = emptySet()) }
    fun parent(): Boolean {
        if (state.value.prefix.isBlank()) return false
        open(state.value.prefix.trimEnd('/').substringBeforeLast('/', "").let { if (it.isBlank()) "" else "$it/" }); return true
    }
    fun select(path: String) { state.value = state.value.copy(selected = if (path in state.value.selected) state.value.selected - path else state.value.selected + path) }
    /** Total uncompressed size of the selected entries, including everything inside selected folders. */
    fun selectedBytes(): Long = state.value.info?.entries?.filter { !it.isDirectory && state.value.selected.isNotEmpty() && pandora.fashmuyhee.dev.features.actions.isPicked(it.path, state.value.selected) }?.sumOf { it.size.toLong() } ?: 0L
    /** Forgets a password the person did not ask to remember once the browser closes. */
    fun leave() { if (!keep) ArchivePasswords.remember(path, "") }
}
