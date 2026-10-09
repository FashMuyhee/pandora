/** What the Clean button would move to the Trash. Pure, no React. */

import type { CategoryFiles } from 'pandora-core';

import type { ReviewGroup } from '@/features/duplicates/types';
import { joinPath } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';

import { CLEAN_GROUPS, type CleanGroupKey, type CleanKey } from '../constants';
import type { CleanPart } from '../types';

/**
 * Paths and bytes of a group's listing.
 *
 * @param key - Group key.
 * @param listing - The group's files, or null while loading.
 * @returns The part (empty while loading).
 */
export function partOf(key: CleanKey, listing: CategoryFiles | null): CleanPart {
  if (!listing) return { key, paths: [], bytes: 0 };
  return { key, paths: listing.hits.map((h) => joinPath(h.parentPath, h.entry.name)), bytes: listing.hits.reduce((n, h) => n + h.entry.size, 0) };
}

/**
 * Everything the included parts would clean. A file in two groups (an old download over 100 MB)
 * is moved and counted once.
 *
 * While Duplicates is included, a group whose kept copy is also picked by another group (an old
 * download that is the oldest copy of a photo) keeps that copy, so a duplicate group is never
 * cleaned away entirely.
 *
 * @param parts - Every part.
 * @param included - Keys the user left on.
 * @param sizeOf - Bytes of a path (from the listings).
 * @param duplicates - Duplicate review groups (their `best` copy is the one Duplicates keeps).
 * @returns Unique paths and their total bytes.
 */
export function cleanPlan(
  parts: CleanPart[],
  included: ReadonlySet<CleanKey>,
  sizeOf: ReadonlyMap<string, number>,
  duplicates: readonly ReviewGroup[] = [],
): { paths: string[]; bytes: number } {
  const paths = new Set<string>();
  for (const p of parts) if (included.has(p.key)) p.paths.forEach((path) => paths.add(path));
  if (included.has('duplicates')) {
    for (const g of duplicates) if (g.copies.every((c) => paths.has(c.path))) paths.delete(g.best);
  }
  let bytes = 0;
  for (const path of paths) bytes += sizeOf.get(path) ?? 0;
  return { paths: [...paths], bytes };
}

/**
 * Subtitle of a group row ("18 files over 100 MB", "Untouched for 90 days").
 *
 * @param key - Group key.
 * @param listing - The group's files, or null while loading.
 * @returns The subtitle.
 */
export function groupSubtitle(key: CleanGroupKey, listing: CategoryFiles | null): string {
  if (!listing) return 'Looking…';
  if (listing.files === 0) return 'Nothing to clean';
  const n = plural(listing.files, CLEAN_GROUPS[key].noun);
  switch (key) {
    case 'large':
      return `${n} over 100 MB`;
    case 'oldDownloads':
      return `${n} untouched for 90 days`;
    case 'installedApks':
      return `${n} already installed`;
    case 'screenshots':
      return `${n} older than 30 days`;
    case 'thumbnails':
      return `${n}, made again when needed`;
  }
}

/**
 * Bar segments: one per included part (in order), the excluded remainder last.
 *
 * @param parts - Every part, in display order.
 * @param included - Keys the user left on.
 * @returns Grow factors per segment, with a flag for the remainder.
 */
export function barSegments(parts: CleanPart[], included: ReadonlySet<CleanKey>): { key: string; grow: number; rest: boolean }[] {
  const total = parts.reduce((n, p) => n + p.bytes, 0) || 1;
  const on = parts.filter((p) => included.has(p.key) && p.bytes > 0).map((p) => ({ key: p.key, grow: p.bytes / total, rest: false }));
  const off = parts.filter((p) => !included.has(p.key)).reduce((n, p) => n + p.bytes, 0) / total;
  return [...on, { key: 'rest', grow: Math.max(off, on.length === 0 ? 1 : 0), rest: true }];
}

/**
 * Label of the Clean button.
 *
 * @param bytes - Bytes it would free.
 * @returns "Clean 2.4 GB" or the empty-state prompt.
 */
export function cleanLabel(bytes: number): string {
  return bytes > 0 ? `Clean ${formatBytes(bytes)}` : 'Pick something to clean';
}
