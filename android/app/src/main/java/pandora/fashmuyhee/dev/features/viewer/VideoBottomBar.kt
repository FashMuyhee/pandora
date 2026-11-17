package pandora.fashmuyhee.dev.features.viewer

import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.*
import androidx.compose.ui.geometry.*
import androidx.compose.ui.semantics.*
import androidx.compose.ui.unit.dp
import pandora.fashmuyhee.dev.ui.*

/** Video timing, buffered seek track and the original captioned speed/subtitle/PiP/rotate/lock/fit dock. */
@Composable internal fun VideoBottomBar(state: VideoUi, model: VideoViewModel, onPip: () -> Unit, privateFile: Boolean) {
    val c = LocalPandoraColors.current
    Column(Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 24.dp).background(c.ground.copy(alpha = .9f))) {
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text("${mediaTime(state.position)} / ${mediaTime(state.duration)}", style = PandoraType.code)
            Text("−${mediaTime(state.duration - state.position)}", style = PandoraType.code, color = c.secondary)
        }
        Box(Modifier.fillMaxWidth().height(44.dp)) {
            Canvas(Modifier.fillMaxWidth().height(4.dp).align(Alignment.Center).padding(horizontal = 10.dp)) {
                drawRect(c.secondary, size = Size(size.width * (state.buffered.toFloat() / state.duration.coerceAtLeast(1)).coerceIn(0f, 1f), size.height))
            }
            Slider(state.position.toFloat().coerceAtMost(state.duration.toFloat().coerceAtLeast(1f)), { model.seek(it.toLong()) }, Modifier.fillMaxSize().semantics { contentDescription = "Seek video"; stateDescription = "${mediaTime(state.position)} of ${mediaTime(state.duration)}" }, valueRange = 0f..state.duration.toFloat().coerceAtLeast(1f), colors = SliderDefaults.colors(thumbColor = c.text, activeTrackColor = c.text, inactiveTrackColor = c.raised.copy(alpha = .6f)))
        }
        Surface(shape = CircleShape, color = c.surface, border = BorderStroke(1.dp, c.border)) {
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 8.dp, vertical = 4.dp), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    TextButton(model::speed, Modifier.semantics { contentDescription = "Speed ${state.speed}×" }) { Text("${state.speed}×") }
                    Text("Speed", style = PandoraType.micro, color = c.secondary)
                }
                if (state.hasSubtitles) VideoTool("subtitles", if (state.subtitles) "On" else "Off", "Subtitles", model::subtitles, state.subtitles)
                if (!privateFile) VideoTool("pip", "PiP", "Picture in picture", onPip)
                VideoTool("rotate", if (state.landscape) "Portrait" else "Rotate", if (state.landscape) "Back to portrait" else "Landscape", model::rotate, state.landscape)
                VideoTool("lock", "Lock", "Lock video controls", model::lock)
                VideoTool(if (state.fill) "fitScreen" else "fillScreen", if (state.fill) "Fill" else "Fit", if (state.fill) "Fit whole frame" else "Fill screen", model::fit)
            }
        }
    }
}

@Composable private fun VideoTool(icon: String, caption: String, label: String, action: () -> Unit, selected: Boolean? = null) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        ViewerButton(icon, label, action, selected = selected)
        Text(caption, style = PandoraType.micro, color = LocalPandoraColors.current.secondary)
    }
}
