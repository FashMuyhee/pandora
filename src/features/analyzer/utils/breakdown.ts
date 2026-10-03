/** "What's using space" rows. Pure functions. */

import type { CategoryScan, FileCategory } from 'pandora-core';

/** One row of the breakdown. */
export interface BreakdownRow {
  key: FileCategory | 'system';
  label: string;
  bytes: number;
  /** -1 when unknown (app data & system). */
  files: number;
}

const ROWS: { key: FileCategory; label: string }[] = [
  { key: 'videos', label: 'Videos' },
  { key: 'photos', label: 'Photos' },
  { key: 'audio', label: 'Audio' },
  { key: 'apps', label: 'APKs' },
  { key: 'documents', label: 'Documents' },
  { key: 'archives', label: 'Archives' },
  { key: 'other', label: 'Other files' },
];

/**
 * Space per type, biggest first, like Home's storage bar. What the scan can't see (apps, their
 * private data, the system) is one last row.
 *
 * @param scan - Category totals.
 * @param used - Used bytes on the volume.
 * @returns Non-empty rows, biggest first, with "App data & system" last.
 */
export function breakdownRows(scan: CategoryScan, used: number): BreakdownRow[] {
  const rows: BreakdownRow[] = ROWS.map(({ key, label }) => ({ key, label, bytes: scan[key].bytes, files: scan[key].files }))
    .filter((r) => r.bytes > 0)
    .sort((a, b) => b.bytes - a.bytes);
  const system = Math.max(used - scan.totalBytes, 0);
  if (system > 0) rows.push({ key: 'system', label: 'Apps, app data & system', bytes: system, files: -1 });
  return rows;
}
