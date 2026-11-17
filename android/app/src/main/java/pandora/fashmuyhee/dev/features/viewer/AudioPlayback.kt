package pandora.fashmuyhee.dev.features.viewer

import android.content.ComponentName
import android.content.Context
import android.net.Uri
import androidx.core.content.ContextCompat
import androidx.media3.common.*
import androidx.media3.session.*
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*
import pandora.fashmuyhee.dev.files.FileItem
import pandora.fashmuyhee.dev.services.AudioFileInfo
import java.io.File
import kotlin.coroutines.resume
import kotlin.coroutines.resumeWithException

/** Current background track and seek/queue state, shared with the mini player. */
internal data class AudioState(val path: String = "", val title: String = "", val artist: String = "", val art: String = "", val playing: Boolean = false, val position: Long = 0, val duration: Long = 0, val shuffle: Boolean = false, val repeat: Int = Player.REPEAT_MODE_OFF, val speed: Float = 1f, val queue: List<String> = emptyList(), val error: String = "")
/** Native controller for a single process-wide MediaSessionService audio queue. */
internal object AudioPlayback {
    val state = MutableStateFlow(AudioState())
    private var controller: MediaController? = null
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    private suspend fun connect(context: Context): MediaController {
        controller?.let { return it }
        val future = MediaController.Builder(context, SessionToken(context, ComponentName(context, PlaybackService::class.java))).buildAsync()
        val value = suspendCancellableCoroutine<MediaController> { continuation ->
            future.addListener({ try { continuation.resume(future.get()) } catch (e: Exception) { continuation.resumeWithException(e) } }, ContextCompat.getMainExecutor(context))
        }
        controller = value
        value.addListener(object : Player.Listener {
            override fun onEvents(player: Player, events: Player.Events) { publish() }
            override fun onPlayerError(error: PlaybackException) { state.value = state.value.copy(error = error.localizedMessage ?: "Couldn't play this audio") }
        })
        scope.launch { while (controller === value) { publish(); delay(250) } }
        return value
    }
    /** Opens the selected track with its folder's ordered queue, preserving an already playing track. */
    suspend fun play(context: Context, files: List<FileItem>, selected: String, info: AudioFileInfo) = withContext(Dispatchers.Main.immediate) {
        val player = connect(context)
        if (state.value.path == selected && player.mediaItemCount > 0) return@withContext
        val queue = files.ifEmpty { listOf(pandora.fashmuyhee.dev.files.fileItem(File(selected))) }
        val items = queue.map { file ->
            val metadata = MediaMetadata.Builder().setTitle(if (file.path == selected) info.title.ifBlank { file.name } else file.name)
                .setArtist(if (file.path == selected) info.artist else "")
                .setArtworkUri(if (file.path == selected && info.artPath.isNotBlank()) Uri.fromFile(File(info.artPath)) else null).build()
            MediaItem.Builder().setMediaId(file.path).setUri(Uri.fromFile(File(file.path))).setMediaMetadata(metadata).build()
        }
        player.setMediaItems(items, queue.indexOfFirst { it.path == selected }.coerceAtLeast(0), 0)
        player.prepare(); player.play(); publish()
    }
    fun toggle() { controller?.let { if (it.isPlaying) it.pause() else it.play() } }
    fun seek(ms: Long) { controller?.seekTo(ms.coerceAtLeast(0)) }
    fun next() { controller?.seekToNextMediaItem() }
    fun previous() { controller?.let { if (it.currentPosition > 3000) it.seekTo(0) else it.seekToPreviousMediaItem() } }
    fun jump(index: Int) { controller?.let { it.seekToDefaultPosition(index); it.play() } }
    fun shuffle() { controller?.let { it.shuffleModeEnabled = !it.shuffleModeEnabled } }
    fun repeat() { controller?.let { it.repeatMode = when (it.repeatMode) { Player.REPEAT_MODE_OFF -> Player.REPEAT_MODE_ALL; Player.REPEAT_MODE_ALL -> Player.REPEAT_MODE_ONE; else -> Player.REPEAT_MODE_OFF } } }
    fun speed() { controller?.let { val choices = listOf(.5f, 1f, 1.25f, 1.5f, 2f); it.setPlaybackSpeed(choices[(choices.indexOf(it.playbackParameters.speed) + 1) % choices.size]) } }
    fun stop() { controller?.let { it.stop(); it.clearMediaItems() }; state.value = AudioState() }
    private fun publish() {
        val player = controller ?: return
        val item = player.currentMediaItem ?: return
        state.value = state.value.copy(path = item.mediaId, title = item.mediaMetadata.title?.toString() ?: File(item.mediaId).name,
            artist = item.mediaMetadata.artist?.toString() ?: "", art = item.mediaMetadata.artworkUri?.path ?: "", playing = player.isPlaying,
            position = player.currentPosition.coerceAtLeast(0), duration = player.duration.coerceAtLeast(0), shuffle = player.shuffleModeEnabled,
            repeat = player.repeatMode, speed = player.playbackParameters.speed, queue = (0 until player.mediaItemCount).map { player.getMediaItemAt(it).mediaId })
    }
}
