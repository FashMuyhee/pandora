package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.graphics.Color
import pandora.fashmuyhee.dev.AppServices
import coil3.compose.AsyncImage
import java.io.File

/**
 * Lazily renders a bounded page and paints occurrence rectangles in the image's zoom coordinates.
 * @param width Requested raster width in physical pixels, bounded by the PDF renderer.
 */
@Composable internal fun PdfPage(path: String, index: Int, ratio: Float, width: Int, matches: List<PdfMatch> = emptyList(), active: PdfMatch? = null) {
    val rendered by produceState<String?>(null, path, index, width) { value = runCatching { AppServices.storage.renderPdfPage(path, index.toDouble(), width.toDouble()).await() }.getOrDefault("") }
    Box(Modifier.fillMaxWidth().aspectRatio(ratio.coerceAtLeast(.05f)).background(Color.White), contentAlignment = Alignment.Center) {
        when {
            rendered == null -> CircularProgressIndicator()
            rendered?.isBlank() == true -> Text("Couldn't render page ${index + 1}", color = Color.Black)
            else -> {
                AsyncImage(File(rendered ?: ""), "Page ${index + 1}", Modifier.fillMaxSize())
                Canvas(Modifier.fillMaxSize()) {
                    matches.forEach { match -> match.rects.forEach { rect ->
                        drawRect(if (match == active) Color(0x99FFB000) else Color(0x66FFE066), Offset(rect[0] * size.width, rect[1] * size.height), Size(rect[2] * size.width, rect[3] * size.height))
                    } }
                }
            }
        }
    }
}
