package pandora.fashmuyhee.dev.features.home

import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.R
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Home: storage summary, categories, quick filters, recent files, favourites, tags and pins. */
@Composable internal fun HomeScreen(app: AppViewModel, model: HomeViewModel = viewModel()) {
    val state by model.state.collectAsState()
    val c = LocalPandoraColors.current
    val list = rememberLazyListState()
    val scrolled by remember { derivedStateOf { list.firstVisibleItemIndex > 0 || list.firstVisibleItemScrollOffset > 0 } }
    fun collection(kind: String, extra: String = "") = app.navigator.open(Destination("category", kind, extra))
    fun open(item: FileItem) = app.open(item)
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().height(56.dp).padding(horizontal = 20.dp), verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                Image(painterResource(R.drawable.pandora_brand), null, Modifier.size(28.dp).clip(RoundedCornerShape(8.dp)))
                Text("Pandora", Modifier.semantics { heading() }, style = PandoraType.title)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                RoundAction("search", "Search", { app.navigator.open(Destination("search")) })
                RoundAction("settings", "Settings", { app.navigator.open(Destination("settings")) })
            }
        }
        HorizontalDivider(thickness = 1.dp, color = if (scrolled) c.separator else androidx.compose.ui.graphics.Color.Transparent)
        LazyColumn(state = list, contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 150.dp), verticalArrangement = Arrangement.spacedBy(28.dp)) {
            item { StorageSummary(state, { app.navigator.selectTab("tools") }, { app.navigator.selectTab("clean") }) }
            if (state.error != null) item { StatusMessage("Couldn't scan storage", state.error ?: "", action = "Rescan", onAction = { AppServices.files.changed() }) }
            item { CategoryTiles(state) { collection(it) } }
            item { QuickFilters(state, { app.navigator.open(Destination("folder", "${AppServices.files.root}/$it")) }, { collection(it) }) }
            if (state.recent.isNotEmpty()) item { FileCardRows("Recent", state.recent, ::open, { collection("recent") }) }
            item { FileCardRows("Favourites", state.favourites, ::open, { collection("favourites") }, empty = "Tap the heart while viewing a picture or playing a song to keep it here.") }
            if (state.tags.isNotEmpty()) item { TagShelf(state.tags) { collection("tagged", it) } }
            item { PinnedFolders(state.pins, ::open) }
        }
    }
}
