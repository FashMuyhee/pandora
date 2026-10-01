/** Builds what the details sheet shows for a file or folder. */

import { extensionOf, dirname } from '@/lib/files';
import { formatBytes, formatDateTime, plural } from '@/lib/format';

import type { DetailsTarget } from '../types';

/** A label/value line in the details table. */
export type DetailRow = [label: string, value: string];

/**
 * Rows of the details table (Properties artboard, condensed).
 *
 * @param target - The file or folder being described.
 * @returns Label/value pairs: kind, contents or size, modified, visibility, location, path.
 */
export function buildDetailRows(target: DetailsTarget): DetailRow[] {
  const { entry, contents, path } = target;
  const isFolder = entry.kind === 'directory';
  const rows: DetailRow[] = [];

  if (isFolder) {
    rows.push(['Kind', 'Folder']);
    if (contents) {
      rows.push(['Contains', `${plural(contents.folders, 'folder')}, ${plural(contents.files, 'file')}`]);
      if (contents.bytes > 0) rows.push(['Size', `${formatBytes(contents.bytes)} in files here`]);
    } else if (entry.childCount >= 0) {
      rows.push(['Contains', plural(entry.childCount, 'item')]);
    }
  } else {
    rows.push(['Kind', extensionOf(entry.name).toUpperCase() || 'File']);
    rows.push(['Size', `${formatBytes(entry.size)} (${Math.round(entry.size).toLocaleString('en-US')} bytes)`]);
  }

  if (entry.modifiedMs > 0) rows.push(['Modified', formatDateTime(entry.modifiedMs)]);
  if (entry.hidden) rows.push(['Visibility', 'Hidden']);
  const where = target.location ?? (path ? dirname(path) : undefined);
  if (where) rows.push(['Location', where]);
  if (isFolder && path) rows.push(['Path', path]);
  return rows;
}

/**
 * One-line summary under the name in the details header.
 *
 * @param target - The file or folder being described.
 * @returns Item count for folders (when known), size for files.
 */
export function detailsSubtitle(target: DetailsTarget): string {
  const { entry, contents } = target;
  if (entry.kind !== 'directory') return formatBytes(entry.size);
  if (contents) return plural(contents.folders + contents.files, 'item');
  return entry.childCount >= 0 ? plural(entry.childCount, 'item') : 'Folder';
}
