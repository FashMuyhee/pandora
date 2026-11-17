package pandora.fashmuyhee.dev.features.viewer

import android.app.PictureInPictureParams
import android.content.pm.ActivityInfo
import android.os.Build
import android.util.Rational
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.*
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.media3.ui.*
import pandora.fashmuyhee.dev.*
import pandora.fashmuyhee.dev.ui.*

/** Native full-screen video with the original controls and PiP only while playback is active. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable internal fun VideoScreen(path: String, app: AppViewModel, pip: Boolean, model: VideoViewModel = viewModel(key = "video:$path")) {
    val state by model.state.collectAsState()
    val activity = AppServices.activity
    val shown = state.controls && !state.locked && !pip
    LaunchedEffect(path) { model.open(path) }
    LaunchedEffect(state.playing, pip, state.controls, state.locked, state.landscape) {
        activity?.let {
            val params = PictureInPictureParams.Builder().setAspectRatio(Rational(16, 9))
            if (Build.VERSION.SDK_INT >= 31) params.setAutoEnterEnabled(state.playing && !path.contains("/vault-open/"))
            it.setPictureInPictureParams(params.build())
            it.requestedOrientation = if (state.landscape) ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE else ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
            val bars = WindowCompat.getInsetsController(it.window, it.window.decorView)
            if (shown) bars.show(WindowInsetsCompat.Type.statusBars()) else bars.hide(WindowInsetsCompat.Type.statusBars())
        }
    }
    DisposableEffect(path) { onDispose {
        model.close()
        activity?.let { it.requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT; if (Build.VERSION.SDK_INT >= 31) it.setPictureInPictureParams(PictureInPictureParams.Builder().setAutoEnterEnabled(false).build()); WindowCompat.getInsetsController(it.window, it.window.decorView).show(WindowInsetsCompat.Type.statusBars()) }
    } }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        AndroidView(factory = { context -> PlayerView(context).apply { player = model.player; useController = false; keepScreenOn = true } }, update = { if (it.player !== model.player) it.player = model.player; it.resizeMode = if (state.fill) AspectRatioFrameLayout.RESIZE_MODE_ZOOM else AspectRatioFrameLayout.RESIZE_MODE_FIT }, modifier = Modifier.fillMaxSize())
        if (!pip) Box(Modifier.fillMaxSize().clickable(onClickLabel = if (shown) "Hide video controls" else "Show video controls", onClick = model::controls))
        if (shown) Column(Modifier.fillMaxSize().padding(horizontal = 16.dp)) {
            ViewerToolbar(path, app)
            Spacer(Modifier.weight(1f))
            if (state.error.isNotBlank()) Text(state.error, color = Color.White)
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
                OutlinedButton({ model.skip(-10_000) }) { Text("−10 s") }
                FilledIconButton(model::toggle, Modifier.size(64.dp).semantics { contentDescription = if (state.playing) "Pause video" else "Play video" }) { PandoraIcon(if (state.playing) "pause" else "play", color = LocalPandoraColors.current.onAccent) }
                OutlinedButton({ model.skip(10_000) }) { Text("+10 s") }
            }
            Spacer(Modifier.weight(1f))
            Slider(state.position.toFloat().coerceAtMost(state.duration.toFloat().coerceAtLeast(1f)), { model.seek(it.toLong()) }, valueRange = 0f..state.duration.toFloat().coerceAtLeast(1f))
            Row(Modifier.fillMaxWidth()) { Text(mediaTime(state.position), Modifier.weight(1f), color = Color.White, style = PandoraType.caption); Text(mediaTime(state.duration), color = Color.White, style = PandoraType.caption) }
            Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                TextButton(model::speed) { Text("${state.speed}×") }
                RoundAction("subtitles", if (state.subtitles) "Turn subtitles off" else "Turn subtitles on", model::subtitles, enabled = state.hasSubtitles)
                RoundAction("pip", "Picture in picture", { activity?.enterPictureInPictureMode(PictureInPictureParams.Builder().setAspectRatio(Rational(16, 9)).build()) })
                RoundAction("lock", "Lock video controls", model::lock)
                RoundAction("grid", if (state.fill) "Fit video" else "Fill screen", model::fit)
                RoundAction("rotate", "Rotate video", model::rotate)
            }
        }
        if (state.locked && state.controls && !pip) Button(model::lock, Modifier.align(Alignment.BottomCenter).padding(30.dp)) { Text("Unlock controls") }
    }
}
