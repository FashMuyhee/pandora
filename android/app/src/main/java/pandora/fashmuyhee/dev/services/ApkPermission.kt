package pandora.fashmuyhee.dev.services

/** Native value passed between the ApkPermission service and its screen. */
internal data class ApkPermission(
  val name: String,
  val label: String,
  val sensitive: Boolean
)
