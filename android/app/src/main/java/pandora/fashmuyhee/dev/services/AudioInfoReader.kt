package pandora.fashmuyhee.dev.services

import pandora.fashmuyhee.dev.R

import android.content.Context
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.os.Build
import java.io.File
import java.security.MessageDigest

/** Tags, stream details and embedded cover art of audio files, for the audio player. */
internal object AudioInfoReader {
  fun read(context: Context, path: String): AudioFileInfo {
    val retriever = MediaMetadataRetriever()
    try {
      retriever.setDataSource(path)
      fun meta(key: Int) = retriever.extractMetadata(key) ?: ""
      val art = retriever.embeddedPicture?.let { saveArt(context, path, it) } ?: ""
      val (sampleRate, bits) = streamFormat(path)
      return AudioFileInfo(
        title = meta(MediaMetadataRetriever.METADATA_KEY_TITLE),
        artist = meta(MediaMetadataRetriever.METADATA_KEY_ARTIST).ifEmpty { meta(MediaMetadataRetriever.METADATA_KEY_ALBUMARTIST) },
        album = meta(MediaMetadataRetriever.METADATA_KEY_ALBUM),
        durationMs = meta(MediaMetadataRetriever.METADATA_KEY_DURATION).toDoubleOrNull() ?: 0.0,
        mimeType = meta(MediaMetadataRetriever.METADATA_KEY_MIMETYPE),
        bitrate = meta(MediaMetadataRetriever.METADATA_KEY_BITRATE).toDoubleOrNull() ?: 0.0,
        sampleRate = sampleRate,
        bitsPerSample = bits,
        artPath = art,
      )
    } catch (e: Exception) {
      return AudioFileInfo("", "", "", 0.0, "", 0.0, 0.0, 0.0, "")
    } finally {
      try { retriever.release() } catch (_: Exception) {}
    }
  }

  /** Sample rate and bit depth from the first audio track (bit depth only where the codec says). */
  private fun streamFormat(path: String): Pair<Double, Double> {
    val extractor = MediaExtractor()
    return try {
      extractor.setDataSource(path)
      for (i in 0 until extractor.trackCount) {
        val f = extractor.getTrackFormat(i)
        if (f.getString(MediaFormat.KEY_MIME)?.startsWith("audio/") != true) continue
        val rate = if (f.containsKey(MediaFormat.KEY_SAMPLE_RATE)) f.getInteger(MediaFormat.KEY_SAMPLE_RATE).toDouble() else 0.0
        val bits =
          if (Build.VERSION.SDK_INT >= 24 && f.containsKey(MediaFormat.KEY_PCM_ENCODING)) {
            when (f.getInteger(MediaFormat.KEY_PCM_ENCODING)) {
              android.media.AudioFormat.ENCODING_PCM_16BIT -> 16.0
              android.media.AudioFormat.ENCODING_PCM_24BIT_PACKED -> 24.0
              android.media.AudioFormat.ENCODING_PCM_32BIT, android.media.AudioFormat.ENCODING_PCM_FLOAT -> 32.0
              else -> 0.0
            }
          } else if (f.containsKey("bits-per-sample")) f.getInteger("bits-per-sample").toDouble() else 0.0
        return rate to bits
      }
      0.0 to 0.0
    } catch (e: Exception) {
      0.0 to 0.0
    } finally {
      extractor.release()
    }
  }

  private fun saveArt(context: Context, path: String, bytes: ByteArray): String {
    val dir = File(context.cacheDir, "audio-art").apply { mkdirs() }
    val name = MessageDigest.getInstance("SHA-1").digest("$path:${File(path).lastModified()}".toByteArray())
      .joinToString("") { "%02x".format(it) }.take(16)
    val out = File(dir, "$name.img")
    if (!out.exists()) out.writeBytes(bytes)
    return out.path
  }
}
