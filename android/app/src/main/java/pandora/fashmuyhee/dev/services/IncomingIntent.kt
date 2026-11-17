package pandora.fashmuyhee.dev.services

/** Native value passed between the IncomingIntent service and its screen. */
internal data class IncomingIntent(
  val kind: IncomingKind,
  val items: Array<IncomingItem>
)
