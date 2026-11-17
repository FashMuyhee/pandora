package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.unit.dp
import androidx.lifecycle.*
import androidx.lifecycle.viewmodel.compose.viewModel
import coil3.compose.AsyncImage
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.files.*
import pandora.fashmuyhee.dev.ui.*
import java.io.File

/** Original audio player with native background playback, folder queue, seek, shuffle/repeat and favourites. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable internal fun AudioScreen(path: String, app: AppViewModel) {
    val model: AudioViewModel = viewModel(key = "audio:$path", factory = object : ViewModelProvider.Factory {
        @Suppress("UNCHECKED_CAST") override fun <T : ViewModel> create(modelClass: Class<T>): T = AudioViewModel(path) as T
    })
    val audio by AudioPlayback.state.collectAsState()
    val info by model.info.collectAsState()
    val error by model.error.collectAsState()
    val revision by app.settings.revision.collectAsState()
    var queue by remember { mutableStateOf(false) }
    val current = audio.path.ifBlank { path }
    val privateFile = current.contains("/vault-open/")
    LaunchedEffect(path) { model.start() }
    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 20.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
        ViewerToolbar(current, app)
        Spacer(Modifier.height(10.dp))
        Box(Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(28.dp)).background(LocalPandoraColors.current.surface), contentAlignment = Alignment.Center) {
            if (audio.art.isNotBlank()) AsyncImage(File(audio.art), "Album art", Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            else PandoraIcon("audio", Modifier.size(80.dp), LocalPandoraColors.current.accent)
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Text(audio.title.ifBlank { File(current).name }, style = PandoraType.title); Text(audio.artist.ifBlank { info?.album ?: "" }, style = PandoraType.body, color = LocalPandoraColors.current.secondary) }
            if (!privateFile) RoundAction("heart", if (remember(revision, current) { app.settings.isFavourite(current) }) "Remove favourite" else "Add favourite", { app.settings.toggleFavourite(current) })
        }
        if (error.isNotBlank() || audio.error.isNotBlank()) Text(error.ifBlank { audio.error }, color = LocalPandoraColors.current.danger)
        Slider(audio.position.toFloat().coerceAtMost(audio.duration.toFloat().coerceAtLeast(1f)), { AudioPlayback.seek(it.toLong()) }, valueRange = 0f..audio.duration.toFloat().coerceAtLeast(1f))
        Row(Modifier.fillMaxWidth()) { Text(mediaTime(audio.position), Modifier.weight(1f), style = PandoraType.caption); Text(mediaTime(audio.duration), style = PandoraType.caption) }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            RoundAction("shuffle", if (audio.shuffle) "Disable shuffle" else "Enable shuffle", AudioPlayback::shuffle)
            RoundAction("skipPrev", "Previous track", AudioPlayback::previous)
            FilledIconButton(AudioPlayback::toggle, Modifier.size(64.dp).semantics { contentDescription = if (audio.playing) "Pause audio" else "Play audio" }) { PandoraIcon(if (audio.playing) "pause" else "play", Modifier.size(28.dp), LocalPandoraColors.current.onAccent) }
            RoundAction("skipNext", "Next track", AudioPlayback::next)
            RoundAction("repeat", "Repeat mode ${audio.repeat}", AudioPlayback::repeat)
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) { TextButton(AudioPlayback::speed) { Text("${audio.speed}×") }; TextButton({ queue = true }) { Text("Up next · ${audio.queue.size}") } }
        info?.let { Text(listOf(it.mimeType.substringAfter('/').uppercase(), if (it.sampleRate > 0) "${it.sampleRate.toInt()} Hz" else "", if (it.bitrate > 0) "${it.bitrate.toInt() / 1000} kbps" else "").filter { text -> text.isNotBlank() }.joinToString(" · "), style = PandoraType.caption, color = LocalPandoraColors.current.secondary) }
        Spacer(Modifier.height(30.dp))
    }
    if (queue) ModalBottomSheet({ queue = false }, containerColor = LocalPandoraColors.current.surface) { Column(Modifier.fillMaxWidth().heightIn(max = 500.dp).verticalScroll(rememberScrollState()).padding(20.dp)) { SectionHeading("Up next"); audio.queue.forEachIndexed { index, track -> ActionRow(File(track).name, icon = if (track == audio.path) "audio" else "file", onClick = { AudioPlayback.jump(index); queue = false }) } } }
}

/** Minutes and seconds from an actual player duration or seek position. */
internal fun mediaTime(ms: Long): String = "%d:%02d".format(ms.coerceAtLeast(0) / 60_000, ms.coerceAtLeast(0) / 1000 % 60)
