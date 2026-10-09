/** Exporting and restoring settings as a JSON file. */

import { File } from 'expo-file-system';
import { getInbox, getStorageAccess } from 'pandora-core';

import { primaryRoot } from '@/features/access/utils/volumes';
import { holdLocks } from '@/features/security/services/lockHold';
import { reloadFilesSettings } from '@/features/settings/services/filesSettings';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { applySecureWindow } from '@/features/vault/services/vaultSession';
import { fileUri } from '@/lib/fileUri';
import { keys, store, writePersisted } from '@/lib/store';

import { backupName, decodeBackup, encodeBackup, isBackupKey } from '../utils/backupFile';

/**
 * Writes every backed-up setting to Download.
 *
 * @returns The file's path and how many settings it holds, or null when it couldn't be written.
 */
export async function exportSettings(): Promise<{ path: string; count: number } | null> {
  const now = new Date();
  const values: Record<string, string> = {};
  for (const key of store.getAllKeys()) {
    if (!isBackupKey(key)) continue;
    const raw = store.getString(key);
    if (raw != null) values[key] = raw;
  }
  const path = `${primaryRoot()}/Download/${backupName(now)}`;
  const ok = await getStorageAccess()
    .writeTextFile(path, encodeBackup(values, now.getTime()))
    .catch(() => false);
  if (!ok) return null;
  writePersisted(keys.backupAt, now.getTime());
  notifyFileChanges({ added: [path] });
  return { path, count: Object.keys(values).length };
}

/** Outcome of a restore. */
export type RestoreResult = { ok: true; count: number } | { ok: false; reason: 'cancelled' | 'invalid' | 'unreadable' };

/**
 * Asks for a backup file and applies it. Settings not in the file are left as they are.
 *
 * @returns How many settings were restored, or why nothing was.
 */
export async function restoreSettings(): Promise<RestoreResult> {
  holdLocks();
  const picked = await getInbox()
    .pickFiles()
    .catch(() => [] as string[]);
  const path = picked[0];
  if (!path) return { ok: false, reason: 'cancelled' };
  let text: string;
  try {
    text = await new File(fileUri(path)).text();
  } catch {
    return { ok: false, reason: 'unreadable' };
  }
  const backup = decodeBackup(text);
  if (!backup) return { ok: false, reason: 'invalid' };
  for (const [key, raw] of Object.entries(backup.values)) store.set(key, raw);
  // Settings held in memory pick the new values up now; hooks on MMKV update by themselves.
  reloadFilesSettings();
  applySecureWindow();
  return { ok: true, count: Object.keys(backup.values).length };
}
