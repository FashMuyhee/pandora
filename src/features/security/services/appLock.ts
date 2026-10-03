/**
 * The app lock: when on, Pandora asks for the passcode or fingerprint when it opens and when it
 * comes back after the "Lock after leaving" delay.
 */

import { getVault } from 'pandora-core';
import { AppState } from 'react-native';

import { LOCK_AFTER } from '../constants';
import { locksHeld } from './lockHold';
import { readSecurity } from './securitySettings';

/** The app lock needs the vault's passcode on this phone; without it the lock would be a dead end. */
function canLock(): boolean {
  if (!readSecurity().appLock) return false;
  try {
    const s = getVault().status();
    return s.exists && s.ready;
  } catch {
    return false;
  }
}

let locked = canLock();
let leftAt = 0;
const listeners = new Set<() => void>();

function set(next: boolean) {
  locked = next;
  listeners.forEach((l) => l());
}

/** Whether the app lock screen is showing. */
export const appLocked = (): boolean => locked;

/** Opens the app after a passcode or fingerprint check passed. */
export function unlockApp(): void {
  set(false);
}

/**
 * Subscribes to lock changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after every change.
 * @returns Unsubscribe.
 */
export function subscribeAppLock(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

AppState.addEventListener('change', (state) => {
  const settings = readSecurity();
  if (!settings.appLock || locksHeld()) return;
  if (state === 'active' && !canLock()) return;
  if (state === 'background') leftAt = Date.now();
  else if (state === 'active' && leftAt > 0) {
    if (Date.now() - leftAt >= (LOCK_AFTER[settings.lockAfter]?.ms ?? 0)) set(true);
    leftAt = 0;
  }
});
