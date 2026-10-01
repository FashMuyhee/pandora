import type { FileEntry, SortKey } from 'pandora-core';

import { keys, readPersisted, store } from '@/lib/store';
import { kindOf, type FileKind } from '@/lib/files';
import { formatDate } from '@/lib/format';

export type Layout = 'list' | 'grid' | 'gallery';
export type GroupBy = 'none' | 'date' | 'type' | 'size';
/** First or second segment of the Order control; meaning depends on the sort key. */
export type Order = 'a' | 'b';

export interface ViewOptions {
  layout: Layout;
  sort: SortKey;
  order: Order;
  group: GroupBy;
  foldersFirst: boolean;
  showHidden: boolean;
}

export const defaultViewOptions: ViewOptions = {
  layout: 'list',
  sort: 'modified',
  order: 'a',
  group: 'none',
  foldersFirst: true,
  showHidden: false,
};

export const SORT_LABELS: Record<SortKey, string> = {
  name: 'Name',
  modified: 'Date modified',
  size: 'Size',
  kind: 'Type',
};

/** Short label for the sort chip in the folder header. */
export const SORT_CHIP: Record<SortKey, string> = {
  name: 'Name',
  modified: 'Recent',
  size: 'Size',
  kind: 'Type',
};

/** Order segment labels per sort (View options artboard). */
export const ORDER_LABELS: Record<SortKey, [string, string]> = {
  name: ['A to Z', 'Z to A'],
  modified: ['Newest first', 'Oldest first'],
  size: ['Largest first', 'Smallest first'],
  kind: ['A to Z', 'Z to A'],
};

/** The first segment is "natural" for the key: A→Z, newest, largest. */
export function isDescending(sort: SortKey, order: Order): boolean {
  const descFirst = sort === 'modified' || sort === 'size';
  return descFirst ? order === 'a' : order === 'b';
}

type PerFolder = Record<string, ViewOptions>;

/** Folder-specific view, else the default view. */
export function loadViewOptions(location: string): { options: ViewOptions; perFolder: boolean } {
  const folders = readPersisted<PerFolder>(keys.viewPerFolder, {});
  const own = folders[location];
  if (own) return { options: { ...defaultViewOptions, ...own }, perFolder: true };
  return { options: { ...defaultViewOptions, ...readPersisted<Partial<ViewOptions>>(keys.viewDefault, {}) }, perFolder: false };
}

export function saveViewOptions(location: string, options: ViewOptions, perFolder: boolean) {
  const folders = readPersisted<PerFolder>(keys.viewPerFolder, {});
  if (perFolder) {
    folders[location] = options;
  } else {
    delete folders[location];
    store.set(keys.viewDefault, JSON.stringify(options));
  }
  store.set(keys.viewPerFolder, JSON.stringify(folders));
}

// ---- Grouping -------------------------------------------------------------------------------

export type Row = { type: 'header'; key: string; title: string } | { type: 'entry'; key: string; entry: FileEntry };

const KIND_TITLES: Record<FileKind, string> = {
  folder: 'Folders',
  image: 'Images',
  video: 'Videos',
  audio: 'Audio',
  pdf: 'PDFs',
  sheet: 'Spreadsheets',
  doc: 'Documents',
  apk: 'Apps',
  archive: 'Archives',
  other: 'Other',
};

function dateBucket(ms: number, now: number): string {
  const label = formatDate(ms, now);
  if (label === 'Yesterday') return label;
  if (/^\d\d:\d\d$/.test(label)) return 'Today';
  const d = new Date(ms);
  const n = new Date(now);
  if (now - ms < 7 * 86_400_000) return 'This week';
  if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth()) return 'Earlier this month';
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

function sizeBucket(e: FileEntry): string {
  if (e.kind === 'directory') return 'Folders';
  if (e.size >= 100e6) return 'Large · over 100 MB';
  if (e.size >= 1e6) return 'Medium · 1 to 100 MB';
  return 'Small · under 1 MB';
}

/** Flattens sorted entries into rows with section headers (order of first appearance). */
export function groupRows(entries: FileEntry[], group: GroupBy, now = Date.now()): Row[] {
  if (group === 'none') return entries.map((entry) => ({ type: 'entry', key: entry.name, entry }));
  const bucketOf = (e: FileEntry) =>
    group === 'date' ? dateBucket(e.modifiedMs, now) : group === 'type' ? KIND_TITLES[kindOf(e)] : sizeBucket(e);

  const order: string[] = [];
  const buckets = new Map<string, FileEntry[]>();
  for (const e of entries) {
    const b = bucketOf(e);
    if (!buckets.has(b)) {
      buckets.set(b, []);
      order.push(b);
    }
    buckets.get(b)!.push(e);
  }
  const rows: Row[] = [];
  for (const b of order) {
    rows.push({ type: 'header', key: `h:${b}`, title: b });
    for (const entry of buckets.get(b)!) rows.push({ type: 'entry', key: entry.name, entry });
  }
  return rows;
}
