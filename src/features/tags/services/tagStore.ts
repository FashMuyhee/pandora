/**
 * Tags, persisted in MMKV and kept in memory for list rows. Tags follow in-app renames and moves
 * and are dropped with their file (subscribed once, when this module loads).
 */

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { remapPaths } from '@/lib/remapPaths';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import { DEFAULT_TAGS } from '../constants';
import type { TagData } from '../types';

let data: TagData = readPersisted<TagData>(keys.tags, { tags: DEFAULT_TAGS, items: [] });
/** Path → colours of its tags, rebuilt on every change, for row dots. */
let colors = buildColors(data);
const listeners = new Set<() => void>();

function buildColors(d: TagData): Map<string, string[]> {
  const byId = new Map(d.tags.map((t) => [t.id, t.color]));
  return new Map(d.items.map((i) => [i.path, i.tags.map((t) => byId.get(t)).filter((c): c is string => !!c)]));
}

/** Current tags (stable between changes). */
export const tagData = (): TagData => data;

/** Path → tag colours (stable between changes). */
export const tagColors = (): Map<string, string[]> => colors;

/**
 * Replaces the saved tags.
 *
 * @param next - New data.
 */
export function saveTags(next: TagData): void {
  data = next;
  colors = buildColors(next);
  writePersisted(keys.tags, next);
  listeners.forEach((l) => l());
}

/**
 * Subscribes to changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after each change.
 * @returns Unsubscribe.
 */
export function subscribeTags(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

subscribeFileChanges(({ removed, added }) => {
  const items = remapPaths(data.items, removed, added);
  if (items !== data.items) saveTags({ ...data, items });
});
