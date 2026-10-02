/**
 * One place to report files Pandora changed, so everything that caches the file system stays
 * in sync: the media library (galleries), the search index and anything subscribed (pins, recents).
 */

import { getPandoraCore, getStorageAccess } from 'pandora-core';

import { snapshotFile } from '../utils/storageIndex';

/**
 * Paths that disappeared and paths that appeared. When both lists have the same length,
 * `added[i]` is where `removed[i]` went (rename, move).
 */
export interface FileChanges {
  removed?: string[];
  added?: string[];
}

const listeners = new Set<(changes: Required<FileChanges>) => void>();

/**
 * Reports changes made in the app: removed paths drop out of the gallery and search, added ones
 * appear in both right away. Listeners run once the search index has the change. Fire and
 * forget; failures only delay the update until the next media scan or index rebuild.
 *
 * @param changes - Absolute paths that were removed and added.
 */
export function notifyFileChanges({ removed = [], added = [] }: FileChanges): void {
  if (removed.length === 0 && added.length === 0) return;
  try {
    getStorageAccess().scanPaths([...removed, ...added]);
  } catch {
    // Not fatal.
  }
  getPandoraCore()
    .updateIndex(removed, added, snapshotFile())
    .catch(() => undefined)
    .finally(() => listeners.forEach((l) => l({ removed, added })));
}

/**
 * Calls `listener` after every in-app change reported through `notifyFileChanges`.
 *
 * @param listener - Receives the removed and added paths.
 * @returns Unsubscribe.
 */
export function subscribeFileChanges(listener: (changes: Required<FileChanges>) => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
