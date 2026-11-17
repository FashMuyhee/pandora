package pandora.fashmuyhee.dev.features.viewer

import androidx.lifecycle.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.features.browser.*
import pandora.fashmuyhee.dev.files.*
import java.io.File

/** Ordered image siblings use the containing folder's saved sort, as in the original viewer. */
internal class ImageViewModel(private val path: String) : ViewModel() {
    val images = MutableStateFlow(listOf(fileItem(File(path))))
    init { viewModelScope.launch {
        runCatching {
            val parent = File(path).parent ?: return@runCatching
            val view = ViewOptions.read(AppServices.settings.obj("view.folders").optJSONObject(parent) ?: AppServices.settings.obj("view.default"), false)
            val siblings = sortedFiles(AppServices.files.list(parent).filter { it.kind == "image" && (view.showHidden || !it.name.startsWith('.')) }, view)
            if (siblings.any { it.path == path }) images.value = siblings
        }.onFailure { android.util.Log.w("Pandora", "Couldn't list images beside $path", it) }
    } }
}
