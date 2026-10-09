/** Pure helpers for reviewing duplicate groups. */

import type { DuplicateGroup } from 'pandora-core';

import { extensionOf, isDocumentKind, kindOf } from '@/lib/files';

import type { DuplicateCopy, DuplicateKind, KeepChoice, ReviewGroup } from '../types';

/** Lower is a better copy to keep: visible, outside app folders, then oldest. */
function keepRank(copy: DuplicateCopy, root: string): number[] {
  const rel = copy.path.slice(root.length);
  return [copy.hit.entry.hidden ? 1 : 0, rel.startsWith('/Android/') ? 1 : 0, copy.hit.entry.modifiedMs];
}

/**
 * The copy to suggest keeping: one people can see (not in a hidden or app folder), the oldest
 * of those (the original), then the shortest path.
 *
 * @param copies - Identical files.
 * @param root - Storage root.
 * @returns The path to keep.
 */
export function bestCopy(copies: DuplicateCopy[], root: string): string {
  const sorted = [...copies].sort((a, b) => {
    const ra = keepRank(a, root);
    const rb = keepRank(b, root);
    for (let i = 0; i < ra.length; i++) if (ra[i] !== rb[i]) return ra[i]! - rb[i]!;
    return a.path.length - b.path.length;
  });
  return sorted[0]!.path;
}

/**
 * Chip a group belongs to, from its file type.
 *
 * @param name - A file name in the group.
 * @returns Photos, Videos, Docs or Other.
 */
export function kindOfName(name: string): DuplicateKind {
  const kind = kindOf({ name, kind: 'file' });
  if (kind === 'image') return 'Photos';
  if (kind === 'video') return 'Videos';
  if (isDocumentKind(kind)) return 'Docs';
  return 'Other';
}

/**
 * The name to show for a group: the kept copy's, unless it has no extension (WhatsApp saves
 * documents as "DOC-…-WA0002."), then the first copy that has one.
 *
 * @param copies - Identical files.
 * @param best - Path of the suggested copy.
 * @returns A file name.
 */
export function groupName(copies: DuplicateCopy[], best: string): string {
  const names = [copies.find((c) => c.path === best), ...copies].map((c) => c?.hit.entry.name ?? '');
  return names.find((n) => extensionOf(n) !== '') ?? names[0]!;
}

/**
 * Turns native groups into review groups with a suggested keeper.
 *
 * @param groups - Groups from the scan.
 * @param root - Storage root.
 * @returns Review groups in the same order (most space to free first).
 */
export function toReviewGroups(groups: DuplicateGroup[], root: string): ReviewGroup[] {
  return groups.map((g) => {
    const copies = g.files.map((hit) => ({ hit, path: `${hit.parentPath}/${hit.entry.name}` }));
    const best = bestCopy(copies, root);
    const name = groupName(copies, best);
    return { sha256: g.sha256, size: g.size, copies, name, kind: kindOfName(name), best };
  });
}

/**
 * Drops paths that are gone (trashed or deleted) and groups left with one copy.
 *
 * @param groups - Native groups.
 * @param removed - Paths that no longer exist.
 * @returns The groups that still have duplicates.
 */
export function pruneGroups(groups: DuplicateGroup[], removed: ReadonlySet<string>): DuplicateGroup[] {
  return groups
    .map((g) => ({ ...g, files: g.files.filter((f) => !removed.has(`${f.parentPath}/${f.entry.name}`)) }))
    .filter((g) => g.files.length > 1);
}

/**
 * The choice that applies to a group. A kept path that is no longer one of the group's copies
 * (deleted elsewhere, or gone after a rescan) falls back to the suggested copy, so a stale
 * choice can never leave a group with nothing kept.
 *
 * @param group - A group on screen.
 * @param keep - Choices made so far.
 * @returns The path to keep, or "all".
 */
export function keepChoiceOf(group: ReviewGroup, keep: Readonly<Record<string, KeepChoice>>): KeepChoice {
  const choice = keep[group.sha256];
  if (choice === 'all') return 'all';
  return choice !== undefined && group.copies.some((c) => c.path === choice) ? choice : group.best;
}

/**
 * Copies that will go to the Trash: every copy but the kept one, in groups not kept whole.
 *
 * @param groups - Groups on screen.
 * @param keep - Choices made so far (missing groups keep their suggested copy).
 * @returns Paths and the bytes they free.
 */
export function plannedDrops(groups: ReviewGroup[], keep: Readonly<Record<string, KeepChoice>>): { paths: string[]; bytes: number } {
  const paths: string[] = [];
  let bytes = 0;
  for (const g of groups) {
    const choice = keepChoiceOf(g, keep);
    if (choice === 'all') continue;
    for (const c of g.copies) {
      if (c.path === choice) continue;
      paths.push(c.path);
      bytes += g.size;
    }
  }
  return { paths, bytes };
}

/**
 * Bytes freed by the copies that actually reached the Trash (a copy that failed to move frees nothing).
 *
 * @param groups - Groups the copies were picked from.
 * @param movedPaths - Original paths of the copies that were moved.
 * @returns Total bytes of the moved copies.
 */
export function freedBytes(groups: ReviewGroup[], movedPaths: readonly string[]): number {
  const sizeOf = new Map<string, number>();
  for (const g of groups) for (const c of g.copies) sizeOf.set(c.path, g.size);
  return movedPaths.reduce((n, p) => n + (sizeOf.get(p) ?? 0), 0);
}

/**
 * "sha256:9f2c…e41a" for a group header.
 *
 * @param sha256 - Lowercase hex digest.
 * @returns The shortened digest.
 */
export function shortHash(sha256: string): string {
  return `sha256:${sha256.slice(0, 4)}…${sha256.slice(-4)}`;
}
