package pandora.fashmuyhee.dev.services

/** Native value passed between the ArchiveEntry service and its screen. */
internal data class ArchiveEntry(
  val path: String,
  val isDirectory: Boolean,
  val size: Double,
  val packedSize: Double,
  val modifiedMs: Double
)
