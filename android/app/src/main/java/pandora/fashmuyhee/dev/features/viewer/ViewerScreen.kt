package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.runtime.Composable
import androidx.compose.material3.Surface
import pandora.fashmuyhee.dev.ui.LocalPandoraColors
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.files.kindOf
import pandora.fashmuyhee.dev.ui.PandoraTheme
import org.json.JSONObject

/** Selects the same built-in viewer family as the original single viewer route. */
@Composable internal fun ViewerScreen(path: String, app: AppViewModel, pip: Boolean) {
    when {
        path.endsWith(".apk", true) -> ApkScreen(path, app)
        kindOf(path) == "image" -> PandoraTheme(JSONObject(app.settings.obj("settings.theme").toString()).put("theme", "amoled")) { Surface(color = LocalPandoraColors.current.ground) { ImageScreen(path, app) } }
        kindOf(path) == "video" -> PandoraTheme(JSONObject(app.settings.obj("settings.theme").toString()).put("theme", "amoled")) { Surface(color = LocalPandoraColors.current.ground) { VideoScreen(path, app, pip) } }
        kindOf(path) == "audio" -> AudioScreen(path, app)
        kindOf(path) == "pdf" -> PdfScreen(path, app)
        else -> TextScreen(path, app)
    }
}
