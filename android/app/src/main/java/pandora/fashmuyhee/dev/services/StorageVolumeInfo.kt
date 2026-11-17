package pandora.fashmuyhee.dev.services

/** Native value passed between the StorageVolumeInfo service and its screen. */
internal data class StorageVolumeInfo(
  val path: String,
  val label: String,
  val isPrimary: Boolean,
  val isRemovable: Boolean,
  val totalBytes: Double,
  val freeBytes: Double
)
