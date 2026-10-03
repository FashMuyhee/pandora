/**
 * Tags, persisted in MMKV and kept in memory for list rows. Tags follow in-app renames and moves
 * and are dropped with their file (subscribed once, when this module loads).
 */

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { remapPaths } from '@/lib/remapPaths';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import { DEFAULT_TAGS } from '../constants';
import type { ParkedTags, TagData } from '../types';

/** Most trashed items whose tags are remembered; the oldest are forgotten first. */
const MAX_PARKED = 1000;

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

/**
 * A tag's name.
 *
 * @param id - Tag id.
 * @returns Its name, or "Tagged" when it no longer exists.
 */
export function tagName(id: string | undefined): string {
  return data.tags.find((t) => t.id === id)?.name ?? 'Tagged';
}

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

/**
 * Takes the tags off items going to the Trash and remembers them under their trash entry.
 * Call before reporting the removal.
 *
 * @param entries - Each trashed item's original path and trash key (`<root>/<id>`).
 */
export function parkTags(entries: { key: string; path: string }[]): void {
  const parked: ParkedTags[] = [];
  let items = data.items;
  for (const { key, path } of entries) {
    const inside = (p: string) => p === path || p.startsWith(path + '/');
    const own = items.filter((i) => inside(i.path));
    if (own.length === 0) continue;
    parked.push({ key, items: own.map((i) => ({ suffix: i.path.slice(path.length), tags: i.tags })) });
    items = items.filter((i) => !inside(i.path));
  }
  if (parked.length === 0) return;
  saveTags({ ...data, items, parked: [...(data.parked ?? []), ...parked].slice(-MAX_PARKED) });
}

/**
 * Puts remembered tags back on restored items (wherever they were restored to).
 *
 * @param entries - Each restored item's trash key and new path.
 */
export function unparkTags(entries: { key: string; path: string }[]): void {
  const parked = data.parked ?? [];
  if (parked.length === 0) return;
  const back = new Map(entries.map((e) => [e.key, e.path]));
  const items = [...data.items];
  const keep: ParkedTags[] = [];
  for (const p of parked) {
    const path = back.get(p.key);
    if (path === undefined) keep.push(p);
    else for (const i of p.items) items.push({ path: path + i.suffix, tags: i.tags });
  }
  if (keep.length !== parked.length) saveTags({ ...data, items, parked: keep });
}

/**
 * Forgets remembered tags of items deleted from the Trash for good.
 *
 * @param keys - Trash keys (`<root>/<id>`).
 */
export function dropParkedTags(keys: string[]): void {
  const parked = data.parked ?? [];
  const gone = new Set(keys);
  const keep = parked.filter((p) => !gone.has(p.key));
  if (keep.length !== parked.length) saveTags({ ...data, parked: keep });
}

/** Forgets every remembered trash tag (the Trash was emptied). */
export function clearParkedTags(): void {
  if (data.parked?.length) saveTags({ ...data, parked: [] });
}

subscribeFileChanges(({ removed, added }) => {
  const items = remapPaths(data.items, removed, added);
  if (items !== data.items) saveTags({ ...data, items });
});
