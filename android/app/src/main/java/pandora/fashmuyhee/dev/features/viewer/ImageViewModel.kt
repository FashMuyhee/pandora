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
    val chips = MutableStateFlow<List<String>>(emptyList())
    private var inspection: Job? = null
    /** Reads dimensions without decoding the bitmap, keeping disk access off the UI thread. */
    fun inspect(item: FileItem) {
        val format = item.name.substringAfterLast('.').let { if (it.equals("jpg", true)) "JPEG" else it.uppercase() }
        chips.value = listOf(formatBytes(item.size), format)
        inspection?.cancel()
        inspection = viewModelScope.launch(Dispatchers.IO) {
            val options = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
            android.graphics.BitmapFactory.decodeFile(item.path, options)
            ensureActive()
            chips.value = listOfNotNull(if (options.outWidth > 0) "${options.outWidth} × ${options.outHeight}" else null, formatBytes(item.size), format)
        }
    }
    init { viewModelScope.launch {
        var listed = false
        AppServices.files.revision.collect {
        runCatching {
            val parent = File(path).parent ?: return@runCatching
            val view = ViewOptions.read(AppServices.settings.obj("view.folders").optJSONObject(parent) ?: AppServices.settings.obj("view.default"), false)
            val siblings = sortedFiles(AppServices.files.list(parent).filter { it.kind == "image" && (view.showHidden || !it.name.startsWith('.')) }, view)
            if (listed || siblings.any { it.path == path }) { images.value = siblings; listed = true }
        }.onFailure { android.util.Log.w("Pandora", "Couldn't list images beside $path", it) }
        }
    } }
}
