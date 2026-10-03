import { getVault } from 'pandora-core';
import { useSyncExternalStore } from 'react';

import { appLocked, subscribeAppLock, unlockApp } from '../services/appLock';

/**
 * Whether the app lock screen should show.
 *
 * @returns `locked`, `biometric` (fingerprint unlock is on for the vault) and `unlock()`.
 */
export function useAppLock() {
  const locked = useSyncExternalStore(subscribeAppLock, appLocked);
  // Read only while locked: the status call is cheap but there's no need for it otherwise.
  const biometric = locked ? safeBiometric() : false;
  return { locked, biometric, unlock: unlockApp };
}

function safeBiometric(): boolean {
  try {
    const s = getVault().status();
    return s.biometricEnabled && s.biometricAvailable;
  } catch {
    return false;
  }
}
