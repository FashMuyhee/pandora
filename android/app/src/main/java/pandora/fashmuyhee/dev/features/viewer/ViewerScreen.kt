package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.runtime.Composable
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.kindOf

/** Selects the same built-in viewer family as the original single viewer route. */
@Composable internal fun ViewerScreen(path: String, app: AppViewModel, pip: Boolean) {
    when {
        path.endsWith(".apk", true) -> ApkScreen(path, app)
        kindOf(path) == "image" -> ImageScreen(path, app)
        kindOf(path) == "video" -> VideoScreen(path, app, pip)
        kindOf(path) == "audio" -> AudioScreen(path, app)
        kindOf(path) == "pdf" -> PdfScreen(path, app)
        else -> TextScreen(path, app)
    }
}
