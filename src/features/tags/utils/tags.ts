/** Tag edits as pure functions over the saved data. No React. */

import { TAG_NAME_MAX } from '../constants';
import type { Tag, TagCoverage, TagData } from '../types';

/**
 * How a tag covers some items.
 *
 * @param data - Saved tags.
 * @param tagId - Tag to check.
 * @param paths - Items being edited.
 * @returns all, some (with how many) or none.
 */
export function coverage(data: TagData, tagId: string, paths: readonly string[]): { state: TagCoverage; count: number } {
  const set = new Set(paths);
  const count = data.items.filter((i) => set.has(i.path) && i.tags.includes(tagId)).length;
  return { state: count === 0 ? 'none' : count === paths.length ? 'all' : 'some', count };
}

/**
 * Puts a tag on every item, or takes it off every item.
 *
 * @param data - Saved tags.
 * @param tagId - The tag.
 * @param paths - Items to change.
 * @param on - Add (true) or remove (false).
 * @returns New data; items left without tags are dropped.
 */
export function setTag(data: TagData, tagId: string, paths: readonly string[], on: boolean): TagData {
  const set = new Set(paths);
  const items = data.items
    .map((i) => (set.has(i.path) ? { ...i, tags: on ? [...new Set([...i.tags, tagId])] : i.tags.filter((t) => t !== tagId) } : i))
    .filter((i) => i.tags.length > 0);
  if (on) for (const p of paths) if (!items.some((i) => i.path === p)) items.push({ path: p, tags: [tagId] });
  return { ...data, items };
}

/**
 * Checks a new tag name.
 *
 * @param name - Typed name.
 * @param tags - Existing tags.
 * @returns An error message, or null when it can be created.
 */
export function tagNameProblem(name: string, tags: Tag[]): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Give the tag a name';
  if (trimmed.length > TAG_NAME_MAX) return `Keep it under ${TAG_NAME_MAX} characters`;
  if (tags.some((t) => t.name.toLowerCase() === trimmed.toLowerCase())) return `${trimmed} already exists`;
  return null;
}

/**
 * Adds a tag.
 *
 * @param data - Saved tags.
 * @param name - Its name.
 * @param color - Its colour.
 * @returns New data and the new tag.
 */
export function createTag(data: TagData, name: string, color: string): { data: TagData; tag: Tag } {
  const tag = { id: `t${Date.now().toString(36)}`, name: name.trim(), color };
  return { data: { ...data, tags: [...data.tags, tag] }, tag };
}
