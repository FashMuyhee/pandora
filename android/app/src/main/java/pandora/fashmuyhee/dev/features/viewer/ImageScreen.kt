package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.pager.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.launch
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Full-screen image pager with tap-to-hide chrome, metadata, thumbnails and reviewed file actions. */
@Composable internal fun ImageScreen(path: String, app: AppViewModel) {
    val model: ImageViewModel = viewModel(key = "images:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = ImageViewModel(path) as T
    })
    val images by model.images.collectAsState()
    val chips by model.chips.collectAsState()
    val revision by app.settings.revision.collectAsState()
    val pager = rememberPagerState(pageCount = { images.size })
    val scope = rememberCoroutineScope()
    var zoomed by remember { mutableStateOf(false) }
    var chrome by remember { mutableStateOf(true) }
    val timer = rememberChromeAutoHide(chrome) { chrome = false }
    if (images.isEmpty()) { LaunchedEffect(Unit) { app.navigator.back() }; return }
    val current = images[pager.currentPage.coerceIn(0, images.lastIndex)]
    val favourite = remember(revision, current.path) { app.settings.isFavourite(current.path) }
    LaunchedEffect(images) { val index = images.indexOfFirst { it.path == path }; if (index >= 0) pager.scrollToPage(index) }
    LaunchedEffect(current.path) { zoomed = false; timer.poke(); model.inspect(current) }
    val activity = AppServices.activity
    LaunchedEffect(chrome) { activity?.let {
        val bars = WindowCompat.getInsetsController(it.window, it.window.decorView)
        if (chrome) bars.show(WindowInsetsCompat.Type.statusBars()) else bars.hide(WindowInsetsCompat.Type.statusBars())
    } }
    DisposableEffect(Unit) { onDispose { activity?.let { WindowCompat.getInsetsController(it.window, it.window.decorView).show(WindowInsetsCompat.Type.statusBars()) } } }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        HorizontalPager(pager, Modifier.fillMaxSize(), userScrollEnabled = !zoomed, key = { images[it].path }) { page ->
            ZoomableImage(images[page].path, images[page].name, Modifier.fillMaxSize(), { if (page == pager.currentPage) zoomed = it }, { chrome = !chrome; timer.poke() })
        }
        AutoHideChrome(chrome, Modifier.align(Alignment.TopCenter), fromTop = true) {
            Row(Modifier.fillMaxWidth().keepsChrome(timer::poke).background(Color.Black.copy(alpha = .85f)).padding(start = 8.dp, end = 16.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                BackButton({ app.navigator.back() })
                Column(Modifier.weight(1f)) {
                    Text(current.name, style = PandoraType.headline, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    if (current.modified > 0) Text(formatDateTime(current.modified), color = LocalPandoraColors.current.secondary, style = PandoraType.caption)
                }
                Text("${pager.currentPage + 1} / ${images.size}", style = PandoraType.code, color = LocalPandoraColors.current.secondary)
            }
        }
        AutoHideChrome(chrome, Modifier.align(Alignment.BottomCenter)) {
            Column(Modifier.fillMaxWidth().keepsChrome(timer::poke).background(Color.Black.copy(alpha = .85f)).padding(vertical = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                ViewerChips(chips, Modifier.padding(horizontal = 20.dp))
                ImageStrip(images, pager.currentPage) { index -> scope.launch { pager.scrollToPage(index) } }
                Surface(Modifier.padding(horizontal = 16.dp), shape = androidx.compose.foundation.shape.CircleShape, color = LocalPandoraColors.current.surface, border = BorderStroke(1.dp, LocalPandoraColors.current.border)) {
                    Row(Modifier.fillMaxWidth().height(64.dp).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceEvenly) {
                        ViewerButton("share", "Share", { app.external { AppServices.storage.shareFile(current.path) } })
                        if (!path.contains("/vault-open/")) ViewerButton("heart", if (favourite) "Remove from favourites" else "Add to favourites", { app.settings.toggleFavourite(current.path) }, selected = favourite)
                        ViewerButton("openWith", "Open with", { app.external { AppServices.storage.openWith(current.path) } })
                        if (!path.contains("/vault-open/")) ViewerButton("info", "Details", { app.showSheet("details", listOf(current)) })
                        if (!path.contains("/vault-open/")) ViewerButton("trash", "Move to Trash", { app.showSheet("delete", listOf(current)) }, danger = true)
                    }
                }
            }
        }
    }
}
