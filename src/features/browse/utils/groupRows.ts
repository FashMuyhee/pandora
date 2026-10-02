import type { FileEntry } from 'pandora-core';

import { kindOf } from '@/lib/files';
import { formatDate } from '@/lib/format';

import { KIND_TITLES } from '../constants';
import type { GroupBy, Row } from '../types';

const WEEK_MS = 7 * 86_400_000;

/**
 * Date section title for a modification time.
 *
 * @param ms - Modified time (ms since epoch).
 * @param now - Reference "now".
 * @returns "Today", "Yesterday", "This week", "Earlier this month", else "Sep 2026".
 */
export function dateBucket(ms: number, now: number): string {
  const label = formatDate(ms, now);
  if (label === 'Yesterday') return label;
  if (/^\d\d:\d\d$/.test(label)) return 'Today';
  if (now - ms < WEEK_MS) return 'This week';
  const d = new Date(ms);
  const n = new Date(now);
  if (d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth()) return 'Earlier this month';
  return d.toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
}

/**
 * Size section title for an entry.
 *
 * @param e - The entry.
 * @returns "Folders", or the Large / Medium / Small file bucket.
 */
export function sizeBucket(e: FileEntry): string {
  if (e.kind === 'directory') return 'Folders';
  if (e.size >= 100e6) return 'Large · over 100 MB';
  if (e.size >= 1e6) return 'Medium · 1 to 100 MB';
  return 'Small · under 1 MB';
}

/**
 * Flattens sorted entries into list rows, inserting a header before each group. Groups appear
 * in order of their first entry, so the sort order is preserved.
 *
 * @param entries - Entries, already sorted.
 * @param group - Grouping mode; "none" yields entry rows only.
 * @param now - Reference "now" for date buckets (injectable for tests).
 * @returns Rows ready for the list.
 */
export function groupRows(entries: FileEntry[], group: GroupBy, now = Date.now()): Row[] {
  if (group === 'none') return entries.map((entry) => ({ type: 'entry', key: entry.name, entry }));
  const bucketOf = (e: FileEntry) =>
    group === 'date' ? dateBucket(e.modifiedMs, now) : group === 'type' ? KIND_TITLES[kindOf(e)] : sizeBucket(e);

  const buckets = new Map<string, FileEntry[]>();
  for (const e of entries) {
    const b = bucketOf(e);
    const list = buckets.get(b);
    if (list) list.push(e);
    else buckets.set(b, [e]);
  }
  const rows: Row[] = [];
  for (const [title, list] of buckets) {
    rows.push({ type: 'header', key: `h:${title}`, title });
    for (const entry of list) rows.push({ type: 'entry', key: entry.name, entry });
  }
  return rows;
}

/** FlashList key extractor for `Row`. */
export const rowKey = (row: Row) => row.key;
/** FlashList item type for `Row` (headers and entries recycle separately). */
export const rowType = (row: Row) => row.type;
/** FlashList layout override: section headers span every column of the grid. */
export const spanHeaders = (layout: { span?: number }, row: Row, _index: number, maxColumns: number) => {
  if (row.type === 'header') layout.span = maxColumns;
};
