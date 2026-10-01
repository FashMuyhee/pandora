/** Pure helpers for multi-select. */

import type { FileEntry } from 'pandora-core';

import { extensionOf } from '@/lib/files';
import { formatBytes, formatDate, plural } from '@/lib/format';

/**
 * Entries whose names are selected, in listing order.
 *
 * @param entries - The folder's entries.
 * @param selected - Selected names.
 * @returns The selected entries.
 */
export function selectedEntries(entries: FileEntry[], selected: ReadonlySet<string>): FileEntry[] {
  return selected.size === 0 ? [] : entries.filter((e) => selected.has(e.name));
}

/**
 * Total size of the selected regular files (folders aren't measured).
 *
 * @param entries - Selected entries.
 * @returns Bytes, or 0 when only folders are selected.
 */
export function selectionBytes(entries: FileEntry[]): number {
  let bytes = 0;
  for (const e of entries) if (e.kind === 'file') bytes += e.size;
  return bytes;
}

/**
 * Selection top bar title.
 *
 * @param count - Number selected.
 * @returns "3 selected", or "Select items" at zero.
 */
export function selectionTitle(count: number): string {
  return count ? `${count} selected` : 'Select items';
}

/**
 * Meta line in the Actions sheet header.
 *
 * @param entries - Selected entries (one or more).
 * @returns "3.2 MB · JPEG · 28 Sep" for one file, "24 items · 28 Sep" for one folder,
 *   "379 KB · 1 folder, 2 files" for several.
 */
export function selectionMeta(entries: FileEntry[]): string {
  if (entries.length !== 1) {
    // The title already says "3 items", so say what they are instead.
    const bytes = selectionBytes(entries);
    const folders = entries.filter((e) => e.kind === 'directory').length;
    const files = entries.length - folders;
    const parts = [folders ? plural(folders, 'folder') : '', files ? plural(files, 'file') : ''].filter(Boolean).join(', ');
    return bytes > 0 ? `${formatBytes(bytes)} · ${parts}` : parts;
  }
  const e = entries[0]!;
  const date = e.modifiedMs > 0 ? ` · ${formatDate(e.modifiedMs)}` : '';
  if (e.kind === 'directory') return `${e.childCount >= 0 ? plural(e.childCount, 'item') : 'Folder'}${date}`;
  const ext = extensionOf(e.name).toUpperCase();
  return `${formatBytes(e.size)}${ext ? ` · ${ext}` : ''}${date}`;
}
