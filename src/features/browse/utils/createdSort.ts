/** Sorting by "date created". Pure functions. */

import type { FileEntry } from 'pandora-core';

/**
 * Sorts entries by when they first appeared on the phone, falling back to their modified time
 * (folders, and files the media library doesn't know).
 *
 * @param entries - Entries (a copy is sorted).
 * @param pathOf - Absolute path of an entry.
 * @param dates - Path → added time (ms).
 * @param descending - Newest first.
 * @param foldersFirst - Keep folders above files.
 * @returns The sorted copy.
 */
export function sortByCreated(
  entries: readonly FileEntry[],
  pathOf: (e: FileEntry) => string,
  dates: Map<string, number>,
  descending: boolean,
  foldersFirst: boolean,
): FileEntry[] {
  const time = (e: FileEntry) => dates.get(pathOf(e)) ?? e.modifiedMs;
  const dir = descending ? -1 : 1;
  return [...entries].sort((a, b) => {
    if (foldersFirst && a.kind !== b.kind) return a.kind === 'directory' ? -1 : b.kind === 'directory' ? 1 : 0;
    return dir * (time(a) - time(b)) || a.name.localeCompare(b.name);
  });
}
