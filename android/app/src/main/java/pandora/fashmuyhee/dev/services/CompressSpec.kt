package pandora.fashmuyhee.dev.services

/** Native value passed between the CompressSpec service and its screen. */
internal data class CompressSpec(
  val sources: Array<String>,
  val destination: String,
  val format: ArchiveFormat,
  val level: Double,
  val password: String
)
