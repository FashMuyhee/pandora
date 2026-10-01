/**
 * One place to report files Pandora changed, so everything that caches the file system stays
 * in sync: the media library (galleries) and the search index.
 */

import { getPandoraCore, getStorageAccess } from 'pandora-core';

import { snapshotFile } from '../utils/storageIndex';

/** Paths that disappeared and paths that appeared. */
export interface FileChanges {
  removed?: string[];
  added?: string[];
}

/**
 * Reports changes made in the app: removed paths drop out of the gallery and search, added ones
 * appear in both right away. Fire and forget; failures only delay the update until the next
 * media scan or index rebuild.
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
    .catch(() => undefined);
}
