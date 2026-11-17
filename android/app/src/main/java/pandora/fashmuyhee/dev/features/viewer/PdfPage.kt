package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*

/** Lazily renders a bounded native PDF page; failed renders expose a readable state. */
@Composable internal fun PdfPage(path: String, index: Int, ratio: Float, width: Int, match: Boolean = false) {
    val rendered by produceState<String?>(null, path, index, width) { value = AppServices.storage.renderPdfPage(path, index.toDouble(), width.toDouble()).await() }
    Box(Modifier.fillMaxWidth().aspectRatio(ratio.coerceAtLeast(.05f)).background(Color.White).then(if (match) Modifier.border(3.dp, LocalPandoraColors.current.accent) else Modifier), contentAlignment = Alignment.Center) {
        when {
            rendered == null -> CircularProgressIndicator()
            rendered?.isBlank() == true -> Text("Couldn't render page ${index + 1}", color = Color.Black)
            else -> ZoomableImage(rendered ?: "", "Page ${index + 1}", Modifier.fillMaxSize())
        }
    }
}
