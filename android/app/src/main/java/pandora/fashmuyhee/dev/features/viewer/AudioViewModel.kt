package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.browser.*
import pandora.fashmuyhee.dev.services.AudioFileInfo
import java.io.File

/** Reads native audio tags and starts the existing folder-playback behavior. */
internal class AudioViewModel(private val path: String) : ViewModel() {
    val info = MutableStateFlow<AudioFileInfo?>(null)
    val error = MutableStateFlow("")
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
