package pandora.fashmuyhee.dev.services

/** Native value passed between the ListResult service and its screen. */
internal data class ListResult(
  val entries: Array<FileEntry>,
  val errorCode: Double,
  val error: String
)
