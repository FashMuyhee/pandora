package pandora.fashmuyhee.dev.services

/** Native value passed between the ExtractSpec service and its screen. */
internal data class ExtractSpec(
  val archive: String,
  val password: String,
  val parent: String,
  val folderName: String,
  val entries: Array<String>,
  val policy: ConflictPolicy
)
