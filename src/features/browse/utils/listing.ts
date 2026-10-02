/** Pure helpers over folder listings. */

import type { FileEntry } from 'pandora-core';

import { ERRNO, isDocumentKind, isPermissionError, kindOf } from '@/lib/files';
import { formatBytes, formatCount } from '@/lib/format';

import type { EntryFilter, FolderStats, Listing } from '../types';

/**
 * Cheap equality for two listings, so a refresh that found no changes keeps the old object and
 * skips a re-render.
 *
 * @param a - Previous listing.
 * @param b - New listing.
 * @returns True when sort, error and every entry's visible fields match.
 */
export function sameListing(a: Listing, b: Listing): boolean {
  if (a.sortSig !== b.sortSig || a.result.errorCode !== b.result.errorCode) return false;
  const x = a.result.entries;
  const y = b.result.entries;
  if (x.length !== y.length) return false;
  for (let i = 0; i < x.length; i++) {
    const p = x[i]!;
    const q = y[i]!;
    if (p.name !== q.name || p.size !== q.size || p.modifiedMs !== q.modifiedMs || p.childCount !== q.childCount || p.kind !== q.kind) {
      return false;
    }
  }
  return true;
}

/**
 * Applies a quick filter chip.
 *
 * @param entries - Entries to filter (order is kept).
 * @param filter - Selected chip.
 * @returns The same array for "all", else the matching subset.
 */
/**
 * How many entries each quick filter would show.
 *
 * @param entries - The folder's entries.
 * @returns Counts per filter (`all` is every entry).
 */
export function filterCounts(entries: FileEntry[]): Record<EntryFilter, number> {
  let images = 0;
  let docs = 0;
  for (const e of entries) {
    const kind = kindOf(e);
    if (kind === 'image') images++;
    else if (isDocumentKind(kind)) docs++;
  }
  return { all: entries.length, images, docs };
}

export function filterEntries(entries: FileEntry[], filter: EntryFilter): FileEntry[] {
  if (filter === 'all') return entries;
  return entries.filter((e) => {
    const kind = kindOf(e);
    return filter === 'images' ? kind === 'image' : isDocumentKind(kind);
  });
}

/**
 * Counts folders and files and sums file sizes.
 *
 * @param entries - Entries directly inside one folder.
 * @returns Folder count, non-folder count and total bytes of regular files.
 */
export function folderStats(entries: FileEntry[]): FolderStats {
  let folders = 0;
  let bytes = 0;
  for (const e of entries) {
    if (e.kind === 'directory') folders++;
    else if (e.kind === 'file') bytes += e.size;
  }
  return { folders, files: entries.length - folders, bytes };
}

/**
 * Subtitle under the folder title.
 *
 * @param stats - Totals for the folder, or null while it is being read.
 * @returns "24 items · 1.2 GB", "1 item", or "Reading folder…".
 */
export function folderSummary(stats: FolderStats | null): string {
  if (!stats) return 'Reading folder…';
  const count = stats.folders + stats.files;
  const size = stats.bytes > 0 ? ` · ${formatBytes(stats.bytes)}` : '';
  return `${formatCount(count)} ${count === 1 ? 'item' : 'items'}${size}`;
}

/**
 * Title and body for a folder that couldn't be read.
 *
 * @param errorCode - errno from the listing.
 * @param message - The native error text, used for unexplained errors.
 * @param allFiles - Whether All files access is on (changes the advice for denials).
 * @returns `title`, `body`, and `denied` (true for permission errors).
 */
export function folderErrorCopy(errorCode: number, message: string, allFiles: boolean): { title: string; body: string; denied: boolean } {
  if (isPermissionError(errorCode)) {
    return {
      title: 'Pandora can’t open this folder',
      body: allFiles ? 'Android is blocking access to it.' : 'Turn on All files access so Pandora can browse every folder.',
      denied: true,
    };
  }
  if (errorCode === ERRNO.ENOENT) return { title: 'This folder is gone', body: 'It was moved or deleted.', denied: false };
  return { title: 'Couldn’t read this folder', body: message, denied: false };
}
