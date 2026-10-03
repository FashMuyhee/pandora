/** Vault file work outside React: import, export, opening, sharing and shredding. */

import { getInbox, getVault, type ArchiveTask, type VaultItem } from 'pandora-core';

import { followTask, type RunningTask } from '@/features/archives/services/archiveTasks';
import { holdLocks } from '@/features/security/services/lockHold';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { shareManyWithOtherApps } from '@/features/viewer/services/openFile';

import { holdForWork, touchVault } from './vaultSession';

/**
 * Encrypts files into the vault; the originals are deleted once each one is safely in.
 *
 * @param paths - Absolute paths of files (not folders).
 * @param onProgress - Called with every snapshot while it runs.
 * @returns The running task.
 */
export function importIntoVault(paths: string[], onProgress: (task: ArchiveTask) => void): RunningTask {
  const task = followTask(getVault().startImport(paths), (t) => {
    // A long import counts as activity, so the idle lock can't pull the key out mid-way.
    touchVault();
    onProgress(t);
  });
  holdForWork(task.done);
  void task.done.then(() => notifyFileChanges({ removed: paths }));
  return task;
}

/**
 * Decrypts files back out of the vault and removes them from it.
 *
 * @param ids - Vault item ids.
 * @param folder - Destination folder, or '' for each file's original folder.
 * @param onProgress - Progress callback.
 * @returns The running task.
 */
export function exportFromVault(ids: string[], folder: string, onProgress: (task: ArchiveTask) => void): RunningTask {
  const task = followTask(getVault().startExport(ids, folder), (t) => {
    touchVault();
    onProgress(t);
  });
  holdForWork(task.done);
  return task;
}

/**
 * Asks the system file picker for files to move into the vault.
 *
 * @returns Real paths (or private copies) of the picked files; [] when cancelled.
 */
export async function pickFilesForVault(): Promise<string[]> {
  holdLocks();
  try {
    return await getInbox().pickFiles();
  } catch {
    return [];
  }
}

/**
 * Decrypts one file to the app cache (wiped on lock).
 *
 * @param item - Vault item.
 * @returns The copy's path, or '' when it couldn't be decrypted.
 */
export async function decryptedCopy(item: VaultItem): Promise<string> {
  try {
    return await getVault().openCopy(item.id);
  } catch {
    return '';
  }
}

/**
 * Shares decrypted copies through the system share sheet.
 *
 * @param items - Vault items.
 * @returns Whether the share sheet opened.
 */
export async function shareFromVault(items: VaultItem[]): Promise<boolean> {
  const paths = (await Promise.all(items.map(decryptedCopy))).filter(Boolean);
  if (paths.length === 0) return false;
  holdLocks();
  return shareManyWithOtherApps(paths);
}

/**
 * Deletes files from the vault for good.
 *
 * @param ids - Vault item ids.
 * @returns How many were removed.
 */
export async function shredFromVault(ids: string[]): Promise<number> {
  try {
    return await getVault().remove(ids);
  } catch {
    return 0;
  }
}
