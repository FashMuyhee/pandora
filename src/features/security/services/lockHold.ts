/**
 * Keeps the app lock and the vault open while Pandora hands off to the system for a moment
 * (file picker, share sheet), which sends the app to the background like leaving it would.
 */

import { AppState } from 'react-native';

/**
 * How soon after `holdLocks()` the trip to the background must start for the hold to count. A
 * hand-off that never happens (no app opens the file, the share failed) must not leave the next
 * real "leave the app" unlocked.
 */
const HOLD_MS = 5_000;

let heldAt = 0;
/** The app went to the background while a hold was in force; cleared once Pandora is back. */
let away = false;

/** Skips locking on the next trip to the background, if it starts within a few seconds. */
export function holdLocks(): void {
  heldAt = Date.now();
}

/** True while a hand-off is in progress. */
export const locksHeld = (): boolean => away || (heldAt > 0 && Date.now() - heldAt < HOLD_MS);

AppState.addEventListener('change', (state) => {
  if (state === 'background' && locksHeld()) away = true;
  // Cleared after the other listeners ran for this change, whatever order they registered in.
  if (state === 'active' && (away || heldAt > 0)) {
    setTimeout(() => {
      away = false;
      heldAt = 0;
    }, 0);
  }
});
