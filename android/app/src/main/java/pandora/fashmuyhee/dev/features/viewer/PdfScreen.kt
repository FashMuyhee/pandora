package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.animation.core.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.launch
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*

/** Scrolling PDF pages, highlighted search occurrences, a page pill and rendered thumbnail strip. */
@Composable internal fun PdfScreen(path: String, app: AppViewModel) {
    val model: PdfViewModel = viewModel(key = "pdf:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = PdfViewModel(path) as T
    })
    val info by model.info.collectAsState()
    val query by model.query.collectAsState()
    val result by model.result.collectAsState()
    val searching by model.searching.collectAsState()
    val error by model.error.collectAsState()
    val bytes by model.bytes.collectAsState()
    val list = rememberLazyListState()
    val page by remember { derivedStateOf {
        val layout = list.layoutInfo
        layout.visibleItemsInfo.firstOrNull { item ->
            val visible = minOf(item.offset + item.size, layout.viewportEndOffset) - maxOf(item.offset, layout.viewportStartOffset)
            visible >= item.size * .5f
        }?.index ?: list.firstVisibleItemIndex
    } }
    val scope = rememberCoroutineScope()
    val width = (LocalWindowInfo.current.containerSize.width - with(LocalDensity.current) { 40.dp.roundToPx() }).coerceIn(320, 1600)
    var find by remember { mutableStateOf(false) }
    var hit by remember { mutableIntStateOf(0) }
    var jump by remember { mutableStateOf(false) }
    var pageText by remember { mutableStateOf("") }
    var strip by remember { mutableStateOf(true) }
    var zoom by remember { mutableFloatStateOf(1f) }
    val matches = remember(result) { pdfMatches(result) }
    val active = matches.getOrNull(hit)
    val count = info?.pageCount?.toInt() ?: 0
    val c = LocalPandoraColors.current
    LaunchedEffect(list) {
        var last = 0
        snapshotFlow { list.firstVisibleItemIndex * 10000 + list.firstVisibleItemScrollOffset }.collect { position ->
            // Scrolling forward hides the strip; scrolling back or reaching the end brings it back.
            if (position != last) strip = position < last || !list.canScrollForward
            last = position
        }
    }
    val stripTimer = rememberChromeAutoHide(strip, paused = jump) { strip = false }
    LaunchedEffect(hit, matches) { if (matches.isNotEmpty()) { strip = true; stripTimer.poke() } }
    val pillLift by animateDpAsState(if (strip && count > 1) 140.dp else 24.dp, if (LocalReducedMotion.current) snap() else tween(240), label = "page pill")
    LaunchedEffect(active) { active?.let { match ->
        list.scrollToItem(match.page)
        val layout = list.layoutInfo
        val item = layout.visibleItemsInfo.firstOrNull { it.index == match.page }
        val top = match.rects.firstOrNull()?.getOrNull(1) ?: 0f
        if (item != null) list.scrollToItem(match.page, (top * item.size - (layout.viewportEndOffset - layout.viewportStartOffset) / 3).toInt().coerceAtLeast(0))
    } }
    Box(Modifier.fillMaxSize().background(c.ground)) {
        Column(Modifier.fillMaxSize()) {
            ViewerToolbar(path, app, subtitle = if (info != null) "${plural(count, "page")} · ${formatBytes(bytes)}" else "", controls = {
                if (info?.searchable == true) ViewerButton("search", if (find) "Close search" else "Search in document", { find = !find; if (!find) model.search("") }, selected = find)
            })
            if (find) ViewerFindBar("Find in document", query, { model.search(it); hit = 0 }, if (matches.isEmpty()) "0" else "${hit + 1} / ${matches.size}", { if (matches.isNotEmpty()) hit = (hit - 1 + matches.size) % matches.size }, { if (matches.isNotEmpty()) hit = (hit + 1) % matches.size })
            if (searching) LinearProgressIndicator(Modifier.fillMaxWidth())
            if (find && !searching && result?.hasText == false) Text("No searchable text in this PDF", Modifier.padding(horizontal = 20.dp), style = PandoraType.caption, color = c.secondary)
            when {
                error.isNotBlank() -> StatusMessage("Couldn't open PDF", error, "pdf", "Open with", { app.external { AppServices.storage.openWith(path) } })
                info == null -> StatusMessage("Opening PDF…", "Reading document pages.", "pdf")
                !info?.error.isNullOrBlank() || count == 0 -> StatusMessage(if (info?.error == "password") "This PDF is password-protected" else "Can't open this PDF", if (info?.error == "password") "Open it in an app that can unlock it." else "The file may be damaged or not a PDF.", "pdf", "Open with", { app.external { AppServices.storage.openWith(path) } })
                else -> {
                    val document = info ?: return
                    PdfZoom(Modifier.weight(1f), { zoom = it }, onTap = { strip = !strip; stripTimer.poke() }) {
                    LazyColumn(state = list, modifier = Modifier.fillMaxSize(), verticalArrangement = Arrangement.spacedBy(16.dp), contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 12.dp, bottom = 140.dp)) {
                        items(count, key = { it }) { page -> PdfPage(path, page, (document.pageWidths[page] / document.pageHeights[page].coerceAtLeast(1.0)).toFloat(), (width * zoom).toInt().coerceAtMost(2400), matches.filter { it.page == page }, active) }
                    }
                    }
                }
            }
        }
        if (count > 0 && info?.error.isNullOrBlank()) {
            Surface(modifier = Modifier.align(Alignment.BottomCenter).padding(bottom = pillLift), shape = CircleShape, color = c.sheet, border = BorderStroke(1.dp, c.border), onClick = { jump = true }) {
                Box(Modifier.heightIn(min = 44.dp).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) { Text("${page + 1} / $count", style = PandoraType.code) }
            }
            if (count > 1) AutoHideChrome(strip, Modifier.align(Alignment.BottomCenter)) {
                PdfThumbStrip(path, count, page, matches.map { it.page }.toSet(), Modifier.keepsChrome(stripTimer::poke)) { target -> scope.launch { list.scrollToItem(target) } }
            }
        }
    }
    if (jump) AlertDialog({ jump = false }, title = { Text("Go to page") }, text = { OutlinedTextField(pageText, { pageText = it.filter(Char::isDigit) }, label = { Text("Page number") }, singleLine = true) }, confirmButton = { TextButton({ val page = (pageText.toIntOrNull() ?: 1).coerceIn(1, count.coerceAtLeast(1)); scope.launch { list.scrollToItem(page - 1) }; jump = false }) { Text("Go") } }, dismissButton = { TextButton({ jump = false }) { Text("Cancel") } })
}
