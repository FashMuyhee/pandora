package pandora.fashmuyhee.dev.services

/** Native value passed between the ArchiveTask service and its screen. */
internal data class ArchiveTask(
  val state: TaskState,
  val entriesDone: Double,
  val entriesTotal: Double,
  val bytesDone: Double,
  val bytesTotal: Double,
  val currentName: String,
  val outputPath: String,
  val skipped: Double,
  val error: String
)
