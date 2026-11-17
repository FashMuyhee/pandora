package pandora.fashmuyhee.dev.services

/** Native value passed between the ApkInfo service and its screen. */
internal data class ApkInfo(
  val label: String,
  val packageName: String,
  val versionName: String,
  val versionCode: Double,
  val minSdk: Double,
  val targetSdk: Double,
  val abis: Array<String>,
  val iconPath: String,
  val permissions: Array<ApkPermission>,
  val certSha256: String,
  val certSubject: String,
  val installedVersion: String,
  val sameSigner: Boolean,
  val error: String
)
