package pandora.fashmuyhee.dev.services

/** Native value passed between the CacheUsage service and its screen. */
internal data class CacheUsage(
  val bytes: Double,
  val files: Double
)
