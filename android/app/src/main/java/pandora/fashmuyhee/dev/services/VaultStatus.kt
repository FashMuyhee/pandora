package pandora.fashmuyhee.dev.services

/** Native value passed between the VaultStatus service and its screen. */
internal data class VaultStatus(
  val exists: Boolean,
  val ready: Boolean,
  val unlocked: Boolean,
  val biometricEnabled: Boolean,
  val biometricAvailable: Boolean,
  val failedAttempts: Double,
  val lockedUntilMs: Double,
  val passcodeChangedMs: Double,
  val phraseShownMs: Double
)
