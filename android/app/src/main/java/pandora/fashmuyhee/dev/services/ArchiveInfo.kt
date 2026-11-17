package pandora.fashmuyhee.dev.services

/** Native value passed between the ArchiveInfo service and its screen. */
internal data class ArchiveInfo(
  val status: ArchiveStatus,
  val format: String,
  val method: String,
  val encryption: String,
  val namesEncrypted: Boolean,
  val entries: Array<ArchiveEntry>,
  val size: Double
)
