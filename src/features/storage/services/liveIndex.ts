/**
 * Fast path for files other apps add while Pandora runs: MediaStore lists what changed since the
 * last check, and those paths go straight into the name index, so Recent and search show a new
 * download in about a second. The full storage walk (seconds on a full phone) still follows for
 * the category totals.
 */

import { getStorageAccess } from 'pandora-core';

import { notifyFileChanges } from './fileChanges';
import { mediaGeneration, readCachedScan } from '../utils/storageIndex';

/** MediaStore generation already applied to the index; null until the first check. */
let applied: number | null = null;
let running: Promise<void> | null = null;

/**
 * Adds files MediaStore saw added or changed since the last check (or since the last full walk)
 * to the name index. Removed files are left to the full walk. Concurrent calls share one check.
 *
 * @param root - Volume root; only files under it are indexed.
 * @returns A promise that settles once the index has the changes.
 */
export function applyMediaChanges(root: string): Promise<void> {
  running ??= apply(root).finally(() => {
    running = null;
  });
  return running;
}

async function apply(root: string): Promise<void> {
  // A full walk since the last check already has everything up to its generation.
  const from = Math.max(applied ?? -1, readCachedScan()?.generation ?? -1);
  if (from < 0) return;
  // Read before the query: anything newer is picked up next time, never skipped.
  const now = mediaGeneration();
  const paths = await getStorageAccess()
    .mediaChangedSince(from)
    .catch(() => [] as string[]);
  if (now >= 0) applied = now;
  const added = paths.filter((p) => p.startsWith(`${root}/`));
  if (added.length > 0) notifyFileChanges({ added }, { mediaScan: false });
}
