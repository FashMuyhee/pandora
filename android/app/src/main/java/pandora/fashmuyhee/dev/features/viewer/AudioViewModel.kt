package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.collectLatest
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.browser.*
import pandora.fashmuyhee.dev.services.AudioFileInfo
import java.io.File

/** Reads native audio tags and starts the existing folder-playback behavior. */
internal class AudioViewModel(private val path: String) : ViewModel() {
    val info = MutableStateFlow<AudioFileInfo?>(null)
    val error = MutableStateFlow("")
    val upcoming = MutableStateFlow<List<Pair<String, AudioFileInfo?>>>(emptyList())
    init { viewModelScope.launch {
        AudioPlayback.state.map { Triple(it.path, it.shuffle, it.repeat) }.distinctUntilChanged().collectLatest { (current, shuffle, repeat) ->
            if (current.isNotBlank()) {
                info.value = null
                try { info.value = AppServices.storage.audioInfo(current).await() }
                catch (e: CancellationException) { throw e }
                catch (e: Exception) { error.value = e.message ?: "Couldn't read audio details" }
                val queue = AudioPlayback.state.value.queue
                val index = queue.indexOf(current)
                val next = if (shuffle || queue.size < 2) emptyList() else (1..minOf(2, queue.size - 1)).mapNotNull { offset ->
                    val at = index + offset
                    if (at < queue.size) queue[at] else if (repeat != 0) queue[at % queue.size] else null
                }
                upcoming.value = next.map { it to null }
                upcoming.value = next.map { track -> track to runCatching { AppServices.storage.audioInfo(track).await() }.getOrNull() }
            }
        }
    } }
    fun start() = viewModelScope.launch {
        try {
            val metadata = AppServices.storage.audioInfo(path).await(); info.value = metadata
            val parent = File(path).parent ?: AppServices.files.root
            val view = ViewOptions.read(AppServices.settings.obj("view.folders").optJSONObject(parent) ?: AppServices.settings.obj("view.default"), false)
            val files = sortedFiles(AppServices.files.list(parent).filter { it.kind == "audio" && (view.showHidden || !it.name.startsWith('.')) }, view)
            AppServices.activity?.let { AudioPlayback.play(it.applicationContext, files, path, metadata) }
        } catch (e: Exception) { error.value = e.message ?: "Couldn't play this audio" }
    }
}
