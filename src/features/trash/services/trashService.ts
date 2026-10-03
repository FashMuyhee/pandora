/**
 * Trash operations across volumes: groups items by their trash root, calls the native core,
 * and reports what moved so galleries and search stay in sync.
 */

import { getPandoraCore } from 'pandora-core';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { clearParkedTags, dropParkedTags, parkTags, unparkTags } from '@/features/tags/services/tagStore';

import { DAY_MS } from '../constants';
import type { TrashedRef, TrashItem } from '../types';
import { allTrashRoots, groupByRoot, trashRootFor } from '../utils/trashPaths';

/** Key of a trash entry for remembered tags: `<trash root>/<id>`. */
const trashKey = (ref: Pick<TrashedRef, 'root' | 'id'>) => `${ref.root}/${ref.id}`;

/**
 * Moves files and folders to their volume's trash.
 *
 * @param paths - Absolute paths.
 * @returns `moved` (refs for Undo) and `failed` (paths that couldn't be moved).
 */
export async function moveToTrash(paths: string[]): Promise<{ moved: TrashedRef[]; failed: string[] }> {
  const core = getPandoraCore();
  const moved: TrashedRef[] = [];
  const failed: string[] = [];
  for (const [root, group] of groupByRoot(paths, trashRootFor)) {
    const results = await core.moveToTrash(group, root);
    results.forEach((r, i) => {
      const originalPath = group[i]!;
      if (r.error === 0) moved.push({ root, id: r.id, originalPath });
      else failed.push(originalPath);
    });
  }
  // Tags wait with the item in the Trash, so Undo and Restore bring them back.
  parkTags(moved.map((m) => ({ key: trashKey(m), path: m.originalPath })));
  notifyFileChanges({ removed: moved.map((m) => m.originalPath) });
  return { moved, failed };
}

/**
 * Puts trashed items back (never overwriting; a taken name gets " (1)").
 *
 * @param refs - Items to restore.
 * @returns Paths they were restored to, and how many failed.
 */
export async function restore(refs: Pick<TrashedRef, 'root' | 'id'>[]): Promise<{ restored: string[]; failed: number }> {
  const core = getPandoraCore();
  const restored: string[] = [];
  const back: { key: string; path: string }[] = [];
  let failed = 0;
  for (const [root, group] of groupByRoot(refs, (r) => r.root)) {
    const results = await core.restoreFromTrash(root, group.map((r) => r.id));
    results.forEach((r, i) => {
      if (r.error !== 0) return void failed++;
      restored.push(r.restoredPath);
      back.push({ key: trashKey(group[i]!), path: r.restoredPath });
    });
  }
  unparkTags(back);
  notifyFileChanges({ added: restored });
  return { restored, failed };
}

/**
 * Permanently deletes trashed items.
 *
 * @param refs - Items to delete.
 * @returns How many couldn't be deleted.
 */
export async function deleteForever(refs: Pick<TrashedRef, 'root' | 'id'>[]): Promise<number> {
  const core = getPandoraCore();
  let failed = 0;
  for (const [root, group] of groupByRoot(refs, (r) => r.root)) {
    const errs = await core.deleteFromTrash(root, group.map((r) => r.id));
    failed += errs.filter((e) => e !== 0).length;
    dropParkedTags(group.filter((_, i) => errs[i] === 0).map(trashKey));
  }
  return failed;
}

/**
 * Permanently deletes files and folders without going through the trash.
 *
 * @param paths - Absolute paths.
 * @returns Paths that couldn't be deleted.
 */
export async function deletePermanently(paths: string[]): Promise<string[]> {
  const errs = await getPandoraCore().deletePermanently(paths);
  const deleted = paths.filter((_, i) => errs[i] === 0);
  notifyFileChanges({ removed: deleted });
  return paths.filter((_, i) => errs[i] !== 0);
}

/**
 * Everything in every volume's trash, newest first.
 *
 * @returns Trashed items with their roots.
 */
export async function listAll(): Promise<TrashItem[]> {
  const core = getPandoraCore();
  const lists = await Promise.all(allTrashRoots().map(async (root) => (await core.listTrash(root)).map((r) => ({ ...r, root }))));
  return lists.flat().sort((a, b) => b.deletedAtMs - a.deletedAtMs);
}

/**
 * Deletes items older than the retention period, on every volume.
 *
 * @param retentionDays - Auto-delete period; 0 = never (does nothing).
 * @returns How many items were removed.
 */
export async function purgeExpired(retentionDays: number): Promise<number> {
  if (retentionDays === 0) return 0;
  const cutoff = Date.now() - retentionDays * DAY_MS;
  const counts = await Promise.all(allTrashRoots().map((root) => getPandoraCore().purgeTrash(root, cutoff)));
  return counts.reduce((a, b) => a + b, 0);
}

/**
 * Empties every volume's trash.
 *
 * @returns How many items were removed.
 */
export async function emptyAll(): Promise<number> {
  const counts = await Promise.all(allTrashRoots().map((root) => getPandoraCore().purgeTrash(root, Number.MAX_VALUE)));
  clearParkedTags();
  return counts.reduce((a, b) => a + b, 0);
}
