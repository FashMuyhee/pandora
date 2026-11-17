package pandora.fashmuyhee.dev.services

/** Native value passed between the WifiTransferStatus service and its screen. */
internal data class WifiTransferStatus(
  val running: Boolean,
  val url: String,
  val pin: String,
  val network: String,
  val clients: Array<WifiClient>,
  val log: Array<WifiLogItem>,
  val error: String
)
