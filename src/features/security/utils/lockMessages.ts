/** Status lines for the lock screens. Pure functions. */

import type { UnlockResult } from 'pandora-core';

/** Wrong passcodes allowed before entry pauses (matches the native rate limit). */
const FREE_ATTEMPTS = 5;

/**
 * "4:59" for a wait.
 *
 * @param ms - Remaining time.
 * @returns Minutes and seconds (hours roll into minutes).
 */
export function formatWait(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * What to say after a passcode attempt that didn't unlock.
 *
 * @param result - The attempt's result.
 * @param failedAttempts - Wrong tries in a row, after this one.
 * @returns The status line.
 */
export function attemptMessage(result: UnlockResult, failedAttempts: number): string {
  if (result === 'wrong') {
    const left = FREE_ATTEMPTS - failedAttempts;
    return left > 0 ? `Wrong passcode · ${left} ${left === 1 ? 'try' : 'tries'} left` : 'Wrong passcode';
  }
  if (result === 'notReady') return 'This vault needs its recovery phrase on this phone';
  return "Couldn't check the passcode. Try again.";
}
