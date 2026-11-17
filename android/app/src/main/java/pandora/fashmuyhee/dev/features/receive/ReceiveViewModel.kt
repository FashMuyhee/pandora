package pandora.fashmuyhee.dev.features.receive

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.services.IO_BUFFER_BYTES
import pandora.fashmuyhee.dev.services.freeFile
import pandora.fashmuyhee.dev.ui.Phase
import java.io.File

/** Save to Pandora state: the shared files, the chosen folder and how saving went. */
internal data class ReceiveUi(val folder: String, val phase: Phase = Phase.IDLE, val saved: List<String> = emptyList(), val failed: Int = 0)

/** Copies shared files into a folder under free names, so nothing already there is overwritten. */
internal class ReceiveViewModel(val items: List<FileItem>, start: String) : ViewModel() {
    val state = MutableStateFlow(ReceiveUi(start))
    /** Picks another folder and allows saving again. */
    fun choose(folder: String) { state.value = ReceiveUi(folder) }
    /**
     * Saves every shared file; ones that can no longer be read are counted, not fatal.
     * @param onSaved Receives the folder after at least one file was saved.
     */
    fun save(onSaved: (String) -> Unit) {
        if (state.value.phase != Phase.IDLE || items.isEmpty()) return
        val folder = state.value.folder
        state.value = state.value.copy(phase = Phase.WORKING)
        viewModelScope.launch {
            val saved = withContext(Dispatchers.IO) {
                items.mapNotNull { item ->
                    runCatching {
                        val out = freeFile(File(folder), item.name.ifBlank { "Shared file" }, false)
                        File(item.path).inputStream().use { input -> out.outputStream().use { input.copyTo(it, IO_BUFFER_BYTES) } }
                        out.path
                    }.getOrNull()
                }
            }
            state.value = state.value.copy(phase = if (saved.isEmpty()) Phase.IDLE else Phase.DONE, saved = saved, failed = items.size - saved.size)
            if (saved.isNotEmpty()) { AppServices.files.changed(); onSaved(folder) }
        }
    }
    /** Removes Pandora's private copies of shared content (under [cacheDir]) once the screen closes. */
    fun cleanup(cacheDir: File) {
        val cache = cacheDir.canonicalPath
        items.map { File(it.path).canonicalFile }.filter { it.path.startsWith("$cache/incoming/") || it.name == "shared-text.txt" && it.parent == cache }.forEach { file ->
            file.delete(); file.parentFile?.takeIf { it.path.startsWith("$cache/incoming/") }?.delete()
        }
    }
}
