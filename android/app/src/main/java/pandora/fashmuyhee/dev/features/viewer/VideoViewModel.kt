package pandora.fashmuyhee.dev.features.viewer

import android.app.Application
import android.net.Uri
import androidx.lifecycle.*
import androidx.media3.common.*
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.exoplayer.DefaultRenderersFactory
import androidx.media3.exoplayer.mediacodec.MediaCodecSelector
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.MutableStateFlow
import java.io.File

/** Native video playback state and the original custom control behavior. */
internal data class VideoUi(val playing: Boolean = false, val position: Long = 0, val duration: Long = 0, val buffered: Long = 0, val controls: Boolean = true, val locked: Boolean = false, val fill: Boolean = false, val landscape: Boolean = false, val speed: Float = 1f, val subtitles: Boolean = true, val hasSubtitles: Boolean = false, val error: String = "", val renderer: Int = 0, val subtitle: String = "")
/** Owns a native ExoPlayer with seek, subtitles, speed and auto-hiding controls. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
internal class VideoViewModel(application: Application, saved: SavedStateHandle) : AndroidViewModel(application) {
    val state = MutableStateFlow(VideoUi())
    private var hide: Job? = null
    private var opened = ""
    private var softwareRetried = false
    private var released = false
    var player = buildPlayer(false)
        private set

    private fun buildPlayer(software: Boolean): ExoPlayer {
        val renderers = DefaultRenderersFactory(getApplication()).setEnableDecoderFallback(true)
        if (software) renderers.setMediaCodecSelector { mime, secure, tunnel ->
            MediaCodecSelector.DEFAULT.getDecoderInfos(mime, secure, tunnel).sortedBy { if (it.softwareOnly) 0 else 1 }
        }
        val player = ExoPlayer.Builder(getApplication(), renderers).setHandleAudioBecomingNoisy(true).build()
        player.addListener(object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) {
                state.value = state.value.copy(playing = player.isPlaying, duration = player.duration.coerceAtLeast(0), hasSubtitles = player.currentTracks.groups.any { it.type == C.TRACK_TYPE_TEXT })
                if (events.contains(Player.EVENT_IS_PLAYING_CHANGED)) { if (player.isPlaying) poke() else { hide?.cancel(); state.value = state.value.copy(controls = true) } }
            }
            override fun onVideoSizeChanged(videoSize: VideoSize) {
                state.value = state.value.copy(subtitle = "${videoSize.width} × ${videoSize.height} · ${File(opened).extension.uppercase()}")
            }
            override fun onPlayerError(error: PlaybackException) {
                val decoding = error.errorCode in setOf(PlaybackException.ERROR_CODE_DECODING_FAILED, PlaybackException.ERROR_CODE_DECODER_INIT_FAILED)
                if (decoding && !softwareRetried) retrySoftware()
                else state.value = state.value.copy(error = "This video couldn't be played. Try Open with from its actions.", controls = true)
            }
        })
        return player
    }
    init {
        viewModelScope.launch { while (true) { if (!released) state.value = state.value.copy(position = player.currentPosition.coerceAtLeast(0), buffered = player.bufferedPosition.coerceAtLeast(0)); delay(250) } }
    }
    private fun retrySoftware() {
        softwareRetried = true
        val item = player.currentMediaItem ?: return
        val position = player.currentPosition
        val play = player.playWhenReady
        player.release()
        player = buildPlayer(true)
        player.setMediaItem(item, position)
        player.prepare()
        player.playWhenReady = play
        state.value = state.value.copy(renderer = state.value.renderer + 1, error = "", controls = true)
    }
    fun open(path: String) {
        if (opened == path) return
        if (released) {
            player = buildPlayer(softwareRetried)
            released = false
            state.value = state.value.copy(renderer = state.value.renderer + 1)
        }
        opened = path
        val file = File(path)
        val subtitles = listOf("srt" to MimeTypes.APPLICATION_SUBRIP, "vtt" to MimeTypes.TEXT_VTT).mapNotNull { (ext, mime) ->
            val sibling = File(file.parentFile, "${file.nameWithoutExtension}.$ext")
            if (sibling.isFile) MediaItem.SubtitleConfiguration.Builder(Uri.fromFile(sibling)).setMimeType(mime).setSelectionFlags(C.SELECTION_FLAG_DEFAULT).build() else null
        }
        player.setMediaItem(MediaItem.Builder().setUri(Uri.fromFile(file)).setSubtitleConfigurations(subtitles).build())
        player.prepare(); player.play(); poke()
    }
    fun toggle() { if (player.isPlaying) player.pause() else player.play(); poke() }
    fun seek(ms: Long) { player.seekTo(ms.coerceIn(0, player.duration.coerceAtLeast(0))); poke() }
    fun skip(ms: Long) = seek(player.currentPosition + ms)
    fun controls() { if (state.value.locked) poke() else { state.value = state.value.copy(controls = !state.value.controls); if (state.value.controls) poke() } }
    fun lock() { state.value = state.value.copy(locked = !state.value.locked, controls = true); poke() }
    fun fit() { state.value = state.value.copy(fill = !state.value.fill); poke() }
    fun rotate() { state.value = state.value.copy(landscape = !state.value.landscape); poke() }
    fun subtitles() { val enabled = !state.value.subtitles; player.trackSelectionParameters = player.trackSelectionParameters.buildUpon().setTrackTypeDisabled(C.TRACK_TYPE_TEXT, !enabled).build(); state.value = state.value.copy(subtitles = enabled); poke() }
    fun speed() { val choices = listOf(.5f, 1f, 1.25f, 1.5f, 2f); val next = choices[(choices.indexOf(state.value.speed) + 1) % choices.size]; player.setPlaybackSpeed(next); state.value = state.value.copy(speed = next); poke() }
    /** Restarts the controls' hide timer after any touch on them. */
    fun touch() = poke()
    private fun poke() {
        hide?.cancel()
        if (player.isPlaying && getApplication<Application>().chromeMayAutoHide()) hide = viewModelScope.launch { delay(ViewerChromeTimeout); state.value = state.value.copy(controls = false) }
    }
    override fun onCleared() { if (!released) player.release() }
    fun close() { hide?.cancel(); player.release(); released = true; opened = "" }
}
