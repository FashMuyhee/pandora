package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Folder audio player with embedded art, waveform seek, transport toggles and an inline Up next list. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun AudioScreen(path: String, app: AppViewModel) {
    val model: AudioViewModel = viewModel(key = "audio:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = AudioViewModel(path) as T
    })
    val audio by AudioPlayback.state.collectAsState()
    val info by model.info.collectAsState()
    val error by model.error.collectAsState()
    val upcoming by model.upcoming.collectAsState()
    val revision by app.settings.revision.collectAsState()
    var queue by remember { mutableStateOf(false) }
    var actions by remember { mutableStateOf(false) }
    val current = audio.path.ifBlank { path }
    val c = LocalPandoraColors.current
    val favourite = remember(revision, current) { app.settings.isFavourite(current) }
    LaunchedEffect(path) { model.start() }
    Column(Modifier.fillMaxSize().background(c.ground)) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(start = 8.dp, end = 12.dp), verticalAlignment = Alignment.CenterVertically) {
            BackButton({ app.navigator.back() })
            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Playing from", style = PandoraType.caption, color = c.secondary)
                Text(File(current).parentFile?.name ?: "Audio", style = PandoraType.code, maxLines = 1)
            }
            ViewerButton("share", "Share", { app.external { AppServices.storage.shareFile(current) } })
            Box {
                ViewerButton("more", "Audio actions", { actions = true })
                DropdownMenu(actions, { actions = false }) {
                    DropdownMenuItem({ Text("Open with") }, { actions = false; app.external { AppServices.storage.openWith(current) } })
                    if (!current.contains("/vault-open/")) DropdownMenuItem({ Text("Move to Trash") }, { actions = false; app.showSheet("delete", listOf(fileItem(File(current)))) })
                }
            }
        }
        Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 24.dp).padding(top = 12.dp, bottom = 32.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                Box(Modifier.widthIn(max = 340.dp).fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(28.dp)).background(c.kind("audio").bg), contentAlignment = Alignment.Center) {
                    if (!info?.artPath.isNullOrBlank()) AsyncImage(File(info!!.artPath), "Album art", Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    else PandoraIcon("audio", Modifier.size(100.dp), c.kind("audio").fg)
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(info?.title?.ifBlank { File(current).nameWithoutExtension } ?: File(current).nameWithoutExtension, style = PandoraType.title)
                    Text(listOfNotNull(info?.artist?.takeIf { it.isNotBlank() }, info?.album?.takeIf { it.isNotBlank() }).joinToString(" · ").ifBlank { "Unknown artist" }, style = PandoraType.subhead, color = c.secondary)
                    Text(audioFormat(info, current), style = PandoraType.code, color = c.secondary)
                }
                if (!current.contains("/vault-open/")) ViewerButton("heart", if (favourite) "Remove favourite" else "Add favourite", { app.settings.toggleFavourite(current) }, selected = favourite)
            }
            if (error.isNotBlank() || audio.error.isNotBlank()) Text(error.ifBlank { audio.error }, color = c.danger)
            Column {
                AudioSeek(File(current).name, audio.position, audio.duration, AudioPlayback::seek)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text(mediaTime(audio.position), style = PandoraType.code, color = c.secondary); Text("−${mediaTime(audio.duration - audio.position)}", style = PandoraType.code, color = c.secondary) }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                ViewerButton("shuffle", "Shuffle", AudioPlayback::shuffle, selected = audio.shuffle)
                ViewerButton("skipPrev", "Previous track", AudioPlayback::previous)
                FilledIconButton(AudioPlayback::toggle, Modifier.size(76.dp).semantics { contentDescription = if (audio.playing) "Pause audio" else "Play audio" }, colors = IconButtonDefaults.filledIconButtonColors(containerColor = c.text, contentColor = c.ground)) { PandoraIcon(if (audio.playing) "pause" else "play", Modifier.size(30.dp), c.ground) }
                ViewerButton("skipNext", "Next track", AudioPlayback::next)
                ViewerButton("repeat", "Repeat mode ${audio.repeat}", AudioPlayback::repeat, selected = audio.repeat != 0)
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                TextButton(AudioPlayback::speed) { Text("${audio.speed}×") }
                TextButton({ queue = true }) { Text("Queue · ${audio.queue.size}") }
            }
            val index = audio.queue.indexOf(current)
            if (upcoming.isNotEmpty()) {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { Text("Up next", style = PandoraType.headline); Text("${index + 1} of ${audio.queue.size}", style = PandoraType.code, color = c.secondary) }
                upcoming.forEach { (track, metadata) -> AudioUpNextRow(track, metadata) { AudioPlayback.jump(audio.queue.indexOf(track)) } }
            }
        }
    }
    if (queue) ModalBottomSheet({ queue = false }, containerColor = c.surface) { Column(Modifier.fillMaxWidth().heightIn(max = 500.dp).verticalScroll(rememberScrollState()).padding(20.dp)) { SectionHeading("Up next"); audio.queue.forEachIndexed { index, track -> ActionRow(File(track).name, icon = if (track == audio.path) "audio" else "file", onClick = { AudioPlayback.jump(index); queue = false }) } } }
}

/** Minutes and seconds from an actual player duration or seek position. */
internal fun mediaTime(ms: Long): String = "%d:%02d".format(ms.coerceAtLeast(0) / 60_000, ms.coerceAtLeast(0) / 1000 % 60)
