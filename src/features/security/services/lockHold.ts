/**
 * Keeps the app lock and the vault open while Pandora hands off to the system for a moment
 * (file picker, share sheet), which sends the app to the background like leaving it would.
 */

import { AppState } from 'react-native';

let held = false;

/** Skips locking on the next trip to the background (cleared once Pandora is back). */
export function holdLocks(): void {
  held = true;
}

/** True while a hand-off is in progress. */
export const locksHeld = (): boolean => held;

AppState.addEventListener('change', (state) => {
  // Cleared after the other listeners ran for this change, whatever order they registered in.
  if (state === 'active' && held) setTimeout(() => (held = false), 0);
});
