package pandora.fashmuyhee.dev.services

/** Native value passed between the WifiLogItem service and its screen. */
internal data class WifiLogItem(
  val id: String,
  val name: String,
  val path: String,
  val upload: Boolean,
  val bytes: Double,
  val total: Double,
  val state: String,
  val atMs: Double
)
