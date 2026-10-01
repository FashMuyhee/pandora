/** Pure transforms from raw search hits to what the result list renders. */

import type { SearchHit } from 'pandora-core';

import { isDocumentKind, joinPath, kindOf } from '@/lib/files';

import { GROUP_ORDER, LARGE_FILE_BYTES, PREVIEW_COUNT } from '../constants';
import type { GroupedHits, ResultRow, SearchFilters, SearchGroup } from '../types';

/**
 * Result section for a hit.
 *
 * @param hit - A search hit.
 * @returns Images, Documents, Folders or Everything else.
 */
export function groupOf(hit: SearchHit): SearchGroup {
  const kind = kindOf(hit.entry);
  if (kind === 'image') return 'Images';
  if (isDocumentKind(kind)) return 'Documents';
  if (kind === 'folder') return 'Folders';
  return 'Everything else';
}

/**
 * Applies the filter pills (except location, which scopes the search itself) and buckets hits.
 *
 * @param hits - Raw hits from the core.
 * @param filters - Pill states.
 * @param now - Reference "now" for the This month filter (injectable for tests).
 * @returns The filtered total and non-empty groups in display order.
 */
export function groupHits(hits: SearchHit[], filters: SearchFilters, now = new Date()): GroupedHits {
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const buckets = new Map<SearchGroup, SearchHit[]>();
  let total = 0;
  for (const h of hits) {
    const group = groupOf(h);
    if (filters.type && group !== 'Images' && group !== 'Documents') continue;
    if (filters.date && h.entry.modifiedMs < monthStart) continue;
    if (filters.size && (h.entry.kind !== 'file' || h.entry.size < LARGE_FILE_BYTES)) continue;
    total++;
    const bucket = buckets.get(group);
    if (bucket) bucket.push(h);
    else buckets.set(group, [h]);
  }
  return { total, list: GROUP_ORDER.filter((g) => buckets.has(g)).map((g) => ({ group: g, hits: buckets.get(g)! })) };
}

/**
 * Flattens groups into list rows: a header per group, then its first hits (or all, when expanded).
 *
 * @param groups - Output of `groupHits`.
 * @param expanded - Which groups show every hit.
 * @returns Rows for the result list.
 */
export function buildResultRows(groups: GroupedHits, expanded: Partial<Record<SearchGroup, boolean>>): ResultRow[] {
  const rows: ResultRow[] = [];
  for (const { group, hits } of groups.list) {
    const all = expanded[group] ?? false;
    rows.push({ type: 'group', key: `g:${group}`, group, count: hits.length, expanded: all });
    for (const hit of all ? hits : hits.slice(0, PREVIEW_COUNT)) rows.push({ type: 'hit', key: hitPath(hit), hit });
  }
  return rows;
}

/**
 * @param hit - A search hit.
 * @returns The hit's absolute path.
 */
export function hitPath(hit: SearchHit): string {
  return joinPath(hit.parentPath, hit.entry.name);
}

/**
 * Folder to open for a hit: the folder itself, or the folder that contains the file.
 *
 * @param hit - A search hit.
 * @returns Absolute folder path.
 */
export function hitFolder(hit: SearchHit): string {
  return hit.entry.kind === 'directory' ? hitPath(hit) : hit.parentPath;
}

/**
 * Where the query matches inside a name, case-insensitively.
 *
 * @param name - File name.
 * @param query - Search text.
 * @returns `[start, end)` of the first match, or null.
 */
export function matchRange(name: string, query: string): [number, number] | null {
  if (!query) return null;
  const i = name.toLowerCase().indexOf(query.toLowerCase());
  return i < 0 ? null : [i, i + query.length];
}

/** Inputs for `searchSummary`. */
export interface SummaryInput {
  query: string;
  hasAccess: boolean;
  indexReady: boolean;
  /** True when the shown results are for the current query (not still loading). */
  upToDate: boolean;
  total: number;
  truncated: boolean;
}

/**
 * Status line above the results.
 *
 * @param input - Query and result state.
 * @returns e.g. "12 results for “pdf”", "Preparing the search index…".
 */
export function searchSummary({ query, hasAccess, indexReady, upToDate, total, truncated }: SummaryInput): string {
  if (!query) return hasAccess ? 'Type a name to search your phone' : 'Search needs All files access';
  if (!indexReady) return 'Preparing the search index…';
  const count = upToDate ? String(total) : '…';
  return `${count} ${total === 1 ? 'result' : 'results'} for “${query}”${truncated ? ' (first 500)' : ''}`;
}
