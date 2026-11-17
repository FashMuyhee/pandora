package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.platform.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.launch
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*

/** Native paginated PDF viewer with page strip, finger-anchored zoom and platform text search. */
@Composable internal fun PdfScreen(path: String, app: AppViewModel) {
    val model: PdfViewModel = viewModel(key = "pdf:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = PdfViewModel(path) as T
    })
    val info by model.info.collectAsState()
    val query by model.query.collectAsState()
    val result by model.result.collectAsState()
    val searching by model.searching.collectAsState()
    val error by model.error.collectAsState()
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val width = (LocalConfiguration.current.screenWidthDp * LocalDensity.current.density).toInt().coerceIn(320, 1600)
    var find by remember { mutableStateOf(false) }
    var hit by remember { mutableIntStateOf(0) }
    var jump by remember { mutableStateOf(false) }
    var pageText by remember { mutableStateOf("") }
    var strip by remember { mutableStateOf(true) }
    LaunchedEffect(list) {
        var last = 0
        snapshotFlow { list.firstVisibleItemIndex * 10000 + list.firstVisibleItemScrollOffset }.collect { position -> strip = position <= last || !list.canScrollForward; last = position }
    }
    LaunchedEffect(result, hit) { result?.hits?.getOrNull(hit)?.let { list.scrollToItem(it.page.toInt()) } }
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.padding(horizontal = 12.dp)) { ViewerToolbar(path, app) }
        Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            TextButton({ jump = true }, enabled = info != null && info?.error.isNullOrBlank()) { Text("Page ${list.firstVisibleItemIndex + 1} of ${info?.pageCount?.toInt() ?: 0}") }
            TextButton({ if (info?.searchable == true) find = !find else app.message("PDF text search requires Android 15 or later") }) { Text("Find") }
        }
        if (find) Row(Modifier.padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(query, { model.search(it); hit = 0 }, Modifier.weight(1f), label = { Text("Find in PDF") }, singleLine = true)
            TextButton({ val count = result?.hits?.size ?: 0; if (count > 0) hit = (hit + 1) % count }) { Text("Next") }
        }
        if (find && !searching && query.isNotBlank()) Text(if (result?.hasText == false) "No searchable text in this PDF" else "${result?.hits?.sumOf { it.count.toInt() } ?: 0} matches", Modifier.padding(12.dp), style = PandoraType.caption)
        if (searching) LinearProgressIndicator(Modifier.fillMaxWidth())
        when {
            error.isNotBlank() -> StatusMessage("Couldn't open PDF", error, "pdf")
            info == null -> CircularProgressIndicator()
            !info?.error.isNullOrBlank() -> StatusMessage("Couldn't open PDF", if (info?.error == "password") "This PDF is password protected. Open it in another app." else "This PDF may be damaged.", "pdf", "Open with", { app.external { AppServices.storage.openWith(path) } })
            else -> {
                val document = info ?: return
                LazyColumn(state = list, modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(horizontal = 8.dp, vertical = 8.dp)) {
                    items(document.pageCount.toInt(), key = { it }) { page -> PdfPage(path, page, (document.pageWidths[page] / document.pageHeights[page].coerceAtLeast(1.0)).toFloat(), width, result?.hits?.any { it.page.toInt() == page } == true) }
                }
                if (strip) LazyRow(Modifier.fillMaxWidth().padding(8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) { items(document.pageCount.toInt()) { page -> ChoiceChip("${page + 1}${if (result?.hits?.any { it.page.toInt() == page } == true) " •" else ""}", list.firstVisibleItemIndex == page, { scope.launch { list.scrollToItem(page) } }) } }
            }
        }
    }
    if (jump) AlertDialog({ jump = false }, title = { Text("Go to page") }, text = { OutlinedTextField(pageText, { pageText = it.filter(Char::isDigit) }, label = { Text("Page number") }, singleLine = true) }, confirmButton = { TextButton({ val page = (pageText.toIntOrNull() ?: 1).coerceIn(1, info?.pageCount?.toInt()?.coerceAtLeast(1) ?: 1); scope.launch { list.scrollToItem(page - 1) }; jump = false }) { Text("Go") } }, dismissButton = { TextButton({ jump = false }) { Text("Cancel") } })
}
