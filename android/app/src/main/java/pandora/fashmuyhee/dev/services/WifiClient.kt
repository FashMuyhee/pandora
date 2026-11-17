package pandora.fashmuyhee.dev.services

/** Native value passed between the WifiClient service and its screen. */
internal data class WifiClient(
  val ip: String,
  val agent: String,
  val sinceMs: Double,
  val lastSeenMs: Double
)
