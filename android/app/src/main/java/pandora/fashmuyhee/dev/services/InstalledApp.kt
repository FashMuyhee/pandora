package pandora.fashmuyhee.dev.services

/** Native value passed between the InstalledApp service and its screen. */
internal data class InstalledApp(
  val packageName: String,
  val label: String,
  val versionName: String,
  val versionCode: Double,
  val system: Boolean,
  val appBytes: Double,
  val dataBytes: Double,
  val cacheBytes: Double,
  val sizesKnown: Boolean,
  val lastUsedMs: Double,
  val installedMs: Double,
  val updatedMs: Double,
  val targetSdk: Double,
  val minSdk: Double,
  val splitCount: Double,
  val apkPath: String
)
