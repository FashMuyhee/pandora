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
        AutoHideChrome(shown, Modifier.align(Alignment.TopCenter), fromTop = true) {
            Box(Modifier.keepsChrome(model::touch).background(Color.Black.copy(alpha = .85f))) { ViewerToolbar(path, app, subtitle = state.subtitle) }
        }
        AutoHideChrome(shown, Modifier.align(Alignment.Center)) {
            Column(Modifier.fillMaxWidth().keepsChrome(model::touch), horizontalAlignment = Alignment.CenterHorizontally) {
                if (state.error.isNotBlank()) Text(state.error, color = Color.White)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
                    FilledTonalButton({ model.skip(-10_000) }, colors = ButtonDefaults.filledTonalButtonColors(containerColor = LocalPandoraColors.current.surface, contentColor = Color.White)) { Text("−10 s") }
                    FilledIconButton(model::toggle, Modifier.size(76.dp).semantics { contentDescription = if (state.playing) "Pause video" else "Play video" }, colors = IconButtonDefaults.filledIconButtonColors(containerColor = Color.White, contentColor = Color.Black)) { PandoraIcon(if (state.playing) "pause" else "play", Modifier.size(30.dp), Color.Black) }
                    FilledTonalButton({ model.skip(10_000) }, colors = ButtonDefaults.filledTonalButtonColors(containerColor = LocalPandoraColors.current.surface, contentColor = Color.White)) { Text("+10 s") }
                }
            }
        }
        AutoHideChrome(shown, Modifier.align(Alignment.BottomCenter)) {
            Box(Modifier.keepsChrome(model::touch)) { VideoBottomBar(state, model, { activity?.enterPictureInPictureMode(PictureInPictureParams.Builder().setAspectRatio(Rational(16, 9)).build()) }, path.contains("/vault-open/")) }
        }
        AutoHideChrome(state.locked && state.controls && !pip, Modifier.align(Alignment.BottomCenter)) { Button(model::lock, Modifier.padding(30.dp)) { Text("Unlock controls") } }
    }
}
