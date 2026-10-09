/**
 * Favourite files (the heart in the image viewer and audio player), persisted in MMKV. They
 * follow in-app renames and moves and drop when their file is deleted (subscribed once, when
 * this module loads).
 */

import { File } from 'expo-file-system';
import type { FileEntry, SearchHit } from 'pandora-core';

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { basename, dirname } from '@/lib/files';
import { remapPaths } from '@/lib/remapPaths';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import type { Favourite } from '../types';
import { fileUri } from '@/lib/fileUri';

/**
 * Reads the favourites outside React.
 *
 * @returns Favourites, oldest first.
 */
export function readFavourites(): Favourite[] {
  return readPersisted<Favourite[]>(keys.favourites, []);
}

/**
 * Adds a file to the favourites, or removes it when it is already one.
 *
 * @param path - Absolute path of the file.
 * @returns True when the file is a favourite afterwards.
 */
export function toggleFavourite(path: string): boolean {
  const favourites = readFavourites();
  const on = favourites.some((f) => f.path === path);
  writePersisted(keys.favourites, on ? favourites.filter((f) => f.path !== path) : [...favourites, { path, addedMs: Date.now() }]);
  return !on;
}

subscribeFileChanges(({ removed, added }) => {
  const stored = readFavourites();
  const next = remapPaths(stored, removed, added);
  if (next !== stored) writePersisted(keys.favourites, next);
});

/**
 * Looks up a favourite on disk as a listing entry, for Home's cards.
 *
 * @param path - Absolute path of the file.
 * @returns The entry with its parent folder, or null when the file is gone (deleted outside the app).
 */
export function statFavourite(path: string): SearchHit | null {
  try {
    const file = new File(fileUri(path));
    if (!file.exists) return null;
    const entry: FileEntry = {
      name: basename(path),
      kind: 'file',
      size: file.size,
      modifiedMs: file.modificationTime ?? 0,
      hidden: basename(path).startsWith('.'),
      isSymlink: false,
      childCount: -1,
    };
    return { parentPath: dirname(path), entry };
  } catch {
    return null;
  }
}
