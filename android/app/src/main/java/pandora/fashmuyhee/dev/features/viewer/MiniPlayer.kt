package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.AppViewModel
import pandora.fashmuyhee.dev.navigation.Destination
import pandora.fashmuyhee.dev.ui.*

/** Existing audio mini player above the dock; audio survives leaving its full-screen player. */
@Composable internal fun MiniPlayer(app: AppViewModel) {
    val state by AudioPlayback.state.collectAsState()
    if (state.path.isBlank()) return
    Surface(shape = RoundedCornerShape(20.dp), color = LocalPandoraColors.current.raised, border = BorderStroke(1.dp, LocalPandoraColors.current.border)) {
        Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).clickable { app.navigator.open(Destination("viewer", state.path)) }.padding(start = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            PandoraIcon("audio", color = LocalPandoraColors.current.accent)
            Text(state.title, Modifier.weight(1f).padding(horizontal = 10.dp), maxLines = 1, overflow = TextOverflow.Ellipsis, style = PandoraType.body)
            IconButton(AudioPlayback::toggle, Modifier.semantics { contentDescription = if (state.playing) "Pause audio" else "Play audio" }) { PandoraIcon(if (state.playing) "pause" else "play") }
            IconButton(AudioPlayback::stop, Modifier.semantics { contentDescription = "Stop audio" }) { PandoraIcon("close") }
        }
    }
}
