/** "Move to Vault" from any file list. */

import { openVault } from '@/lib/navigation';

import { queueImport } from './vaultSession';

/**
 * Sends files to the vault: it opens (asking to set up or unlock first) and encrypts them once open.
 *
 * @param paths - Absolute paths of files (not folders).
 */
export function moveToVault(paths: string[]): void {
  if (paths.length === 0) return;
  queueImport(paths);
  openVault();
}
