package pandora.fashmuyhee.dev.services

/** Native value passed between the IncomingItem service and its screen. */
internal data class IncomingItem(
  val uri: String,
  val name: String,
  val size: Double,
  val mimeType: String,
  val path: String
)
