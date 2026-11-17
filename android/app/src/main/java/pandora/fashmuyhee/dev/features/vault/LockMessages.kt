package pandora.fashmuyhee.dev.features.vault

import pandora.fashmuyhee.dev.services.UnlockResult

/** Wrong tries allowed before the passcode wait starts, matching the vault's rate limit. */
internal const val FREE_ATTEMPTS = 5

/** "m:ss" left on a passcode wait, rounded up to the second. */
internal fun formatWait(ms: Long): String { val s = ((ms.coerceAtLeast(0) + 999) / 1000); return "${s / 60}:${(s % 60).toString().padStart(2, '0')}" }

/**
 * The status line after a passcode attempt that didn't unlock; empty while blocked, when the lock
 * screen shows its own countdown.
 * @param failed Wrong tries in a row, including this one.
 */
internal fun attemptMessage(result: UnlockResult, failed: Int): String = when (result) {
    UnlockResult.WRONG -> (FREE_ATTEMPTS - failed).let { left -> if (left > 0) "Wrong passcode · $left ${if (left == 1) "try" else "tries"} left" else "Wrong passcode" }
    UnlockResult.NOTREADY -> "This vault needs its recovery phrase on this phone"
    UnlockResult.BLOCKED -> ""
    else -> "Couldn't check the passcode. Try again."
}
