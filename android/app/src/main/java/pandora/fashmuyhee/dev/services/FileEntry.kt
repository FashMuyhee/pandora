package pandora.fashmuyhee.dev.services

/** Native value passed between the FileEntry service and its screen. */
internal data class FileEntry(
  val name: String,
  val kind: EntryKind,
  val size: Double,
  val modifiedMs: Double,
  val hidden: Boolean,
  val isSymlink: Boolean,
  val childCount: Double
)
