package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.AppServices
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Lazy rendered page thumbnails with selected and matching-page semantics. */
@Composable internal fun PdfThumbStrip(path: String, count: Int, page: Int, hits: Set<Int>, modifier: Modifier = Modifier, onPick: (Int) -> Unit) {
    val c = LocalPandoraColors.current
    val list = rememberLazyListState()
    LaunchedEffect(page) { list.scrollToItem((page - 2).coerceAtLeast(0)) }
    Surface(modifier.padding(horizontal = 16.dp).padding(bottom = 24.dp), shape = RoundedCornerShape(32.dp), color = c.sheet, border = BorderStroke(1.dp, c.border)) {
    LazyRow(Modifier.fillMaxWidth().padding(vertical = 10.dp), state = list, contentPadding = PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        items(count, key = { it }) { index ->
            val rendered by produceState("", path, index) { value = runCatching { AppServices.storage.renderPdfPage(path, index.toDouble(), 120.0).await() }.getOrDefault("") }
            Column(Modifier.width(52.dp).clip(RoundedCornerShape(8.dp)).border(if (index == page) 2.dp else 1.dp, if (index == page) c.accent else c.border, RoundedCornerShape(8.dp))
                .clickable(role = Role.Button) { onPick(index) }.semantics { contentDescription = "Show page ${index + 1}${if (index in hits) ", contains matches" else ""}"; selected = index == page }, horizontalAlignment = Alignment.CenterHorizontally) {
                if (rendered.isNotBlank()) AsyncImage(File(rendered), null, Modifier.size(48.dp, 60.dp)) else Box(Modifier.size(48.dp, 60.dp))
                Text("${index + 1}${if (index in hits) " •" else ""}", style = PandoraType.code, color = c.secondary)
            }
        }
    }
    }
}
