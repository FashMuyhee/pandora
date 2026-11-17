package pandora.fashmuyhee.dev.services

/** Native value passed between the VaultItem service and its screen. */
internal data class VaultItem(
  val id: String,
  val name: String,
  val size: Double,
  val modifiedMs: Double,
  val addedMs: Double,
  val fromFolder: String,
  val thumbPath: String
)
