/** Sorting, filtering and grouping of category items into list rows. */

import { isDescending } from '@/features/browse/utils/viewOptions';
import { dateBucket, sizeBucket } from '@/features/browse/utils/groupRows';
import { extensionOf } from '@/lib/files';

import type { CategoryItem, CategoryRow, CategoryView } from '../types';

/** Ascending comparator for one sort key ("created" uses the media library's dates when known). */
function compareBy(sort: CategoryView['sort'], created?: Map<string, number> | null): (a: CategoryItem, b: CategoryItem) => number {
  switch (sort) {
    case 'created': {
      const time = (i: CategoryItem) => created?.get(i.path) ?? i.hit.entry.modifiedMs;
      return (a, b) => time(a) - time(b);
    }
    case 'size':
      return (a, b) => a.hit.entry.size - b.hit.entry.size;
    case 'name':
      return (a, b) => a.hit.entry.name.toLowerCase().localeCompare(b.hit.entry.name.toLowerCase());
    case 'kind':
      return (a, b) => extensionOf(a.hit.entry.name).localeCompare(extensionOf(b.hit.entry.name));
    default:
      return (a, b) => a.hit.entry.modifiedMs - b.hit.entry.modifiedMs;
  }
}

/**
 * Applies the hidden toggle and the location chip.
 *
 * @param items - All items of the category.
 * @param showHidden - Keep files inside hidden folders.
 * @param source - Location to keep, or null for every location.
 * @returns The items that pass, in their original order.
 */
export function filterItems(items: CategoryItem[], showHidden: boolean, source: string | null): CategoryItem[] {
  if (showHidden && !source) return items;
  return items.filter((i) => (showHidden || !i.hit.entry.hidden) && (!source || i.source === source));
}

/**
 * Sorts items for the view (a copy; ties keep newest first).
 *
 * @param items - Items to sort.
 * @param view - Sort key and order.
 * @param created - Path → date created, for the "created" sort.
 * @returns A new sorted array.
 */
export function sortItems(items: CategoryItem[], view: Pick<CategoryView, 'sort' | 'order'>, created?: Map<string, number> | null): CategoryItem[] {
  const cmp = compareBy(view.sort, created);
  const dir = isDescending(view.sort, view.order) ? -1 : 1;
  return [...items].sort((a, b) => dir * cmp(a, b) || b.hit.entry.modifiedMs - a.hit.entry.modifiedMs);
}

/**
 * Flattens sorted items into rows, with a header before each group (groups in order of first
 * appearance, so the sort is kept).
 *
 * @param items - Items, already sorted.
 * @param group - Grouping mode.
 * @param now - Reference "now" for date buckets.
 * @returns Rows for the list.
 */
export function buildCategoryRows(items: CategoryItem[], group: CategoryView['group'], now = Date.now()): CategoryRow[] {
  if (group === 'none') return items.map((item) => ({ type: 'item', key: item.path, item }));
  const bucketOf = (i: CategoryItem) =>
    group === 'source' ? i.source : group === 'date' ? dateBucket(i.hit.entry.modifiedMs, now) : sizeBucket(i.hit.entry);
  const buckets = new Map<string, CategoryItem[]>();
  for (const i of items) {
    const b = bucketOf(i);
    const list = buckets.get(b);
    if (list) list.push(i);
    else buckets.set(b, [i]);
  }
  const rows: CategoryRow[] = [];
  for (const [title, list] of buckets) {
    rows.push({ type: 'header', key: `h:${title}`, title: `${title} · ${list.length.toLocaleString('en-US')}` });
    for (const item of list) rows.push({ type: 'item', key: item.path, item });
  }
  return rows;
}
