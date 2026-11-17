package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import kotlinx.coroutines.launch
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Full-screen image pager with finger-anchored zoom, favourites and the existing thumbnail strip. */
@Composable internal fun ImageScreen(path: String, app: AppViewModel) {
    val model: ImageViewModel = viewModel(key = "images:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = ImageViewModel(path) as T
    })
    val images by model.images.collectAsState()
    val revision by app.settings.revision.collectAsState()
    val pager = rememberPagerState(pageCount = { images.size })
    val scope = rememberCoroutineScope()
    var zoomed by remember { mutableStateOf(false) }
    val current = images.getOrNull(pager.currentPage) ?: return
    LaunchedEffect(images) { val index = images.indexOfFirst { it.path == path }; if (index >= 0) pager.scrollToPage(index) }
    LaunchedEffect(pager.currentPage) { zoomed = false }
    Column(Modifier.fillMaxSize().background(Color.Black).padding(horizontal = 12.dp)) {
        ViewerToolbar(current.path, app)
        HorizontalPager(pager, Modifier.weight(1f), userScrollEnabled = !zoomed, key = { images[it].path }) { page -> ZoomableImage(images[page].path, images[page].name, Modifier.fillMaxSize(), { zoomed = it }) }
        Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
            Text("${pager.currentPage + 1} of ${images.size} · ${formatBytes(current.size)}", style = PandoraType.caption, color = Color.White)
            if (!path.contains("/vault-open/")) RoundAction("heart", if (remember(revision, current.path) { app.settings.isFavourite(current.path) }) "Remove favourite" else "Add favourite", { app.settings.toggleFavourite(current.path) })
        }
        LazyRow(Modifier.fillMaxWidth().padding(bottom = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            itemsIndexed(images, key = { _, item -> item.path }) { index, item -> AsyncImage(File(item.path), "Open image ${index + 1}", Modifier.size(52.dp).clip(RoundedCornerShape(10.dp)).border(if (index == pager.currentPage) 2.dp else 0.dp, LocalPandoraColors.current.accent, RoundedCornerShape(10.dp)).clickable { scope.launch { pager.scrollToPage(index) } }, contentScale = ContentScale.Crop) }
        }
    }
}
