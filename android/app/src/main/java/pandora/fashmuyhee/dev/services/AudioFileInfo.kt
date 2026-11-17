package pandora.fashmuyhee.dev.services

/** Native value passed between the AudioFileInfo service and its screen. */
internal data class AudioFileInfo(
  val title: String,
  val artist: String,
  val album: String,
  val durationMs: Double,
  val mimeType: String,
  val bitrate: Double,
  val sampleRate: Double,
  val bitsPerSample: Double,
  val artPath: String
)
