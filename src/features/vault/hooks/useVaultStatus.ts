import { useSyncExternalStore } from 'react';

import { subscribeVault, vaultStatus } from '../services/vaultSession';

/**
 * The vault's status, re-rendering when it locks, unlocks or changes.
 *
 * @returns The current `VaultStatus`.
 */
export function useVaultStatus() {
  return useSyncExternalStore(subscribeVault, vaultStatus);
}
