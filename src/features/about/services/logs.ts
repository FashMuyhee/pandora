/** Exporting Pandora's logs for bug reports. */

import { getStorageAccess } from 'pandora-core';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { primaryRoot } from '@/features/access/utils/volumes';

/**
 * Saves Pandora's recent log lines to Download as a text file.
 *
 * @param now - Used for the file name.
 * @returns The file's path and size, or null when it couldn't be written.
 */
export async function exportLogs(now = new Date()): Promise<{ path: string; bytes: number } | null> {
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
  const path = `${primaryRoot()}/Download/pandora-logs-${stamp}.txt`;
  const bytes = await getStorageAccess()
    .exportLogs(path)
    .catch(() => -1);
  if (bytes < 0) return null;
  notifyFileChanges({ added: [path] });
  return { path, bytes };
}
