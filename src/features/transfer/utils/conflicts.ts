/** Conflict detection and destination naming for Copy / Move. Pure functions, no React. */

import type { FileEntry, TransferItem } from 'pandora-core';

import { joinPath, kindOf } from '@/lib/files';

import type { ClipboardItem, Conflict, ConflictChoice } from '../types';

/**
 * Items whose name already exists in the destination (case-insensitive, as on Android storage).
 *
 * @param items - Items being pasted.
 * @param destination - Entries already in the destination folder.
 * @returns One conflict per clashing item, in paste order.
 */
export function findConflicts(items: ClipboardItem[], destination: FileEntry[]): Conflict[] {
  const byName = new Map(destination.map((e) => [e.name.toLowerCase(), e]));
  const out: Conflict[] = [];
  for (const incoming of items) {
    const existing = byName.get(incoming.entry.name.toLowerCase());
    if (existing) out.push({ incoming, existing });
  }
  return out;
}

/**
 * A free "Keep both" name: "photo (1).jpg", "photo (2).jpg"; folders get the suffix at the end.
 *
 * @param name - Wanted name.
 * @param taken - Names already used (compared case-insensitively).
 * @param isFolder - Folders keep dots as part of the name.
 * @returns The first free variant.
 */
export function uniqueName(name: string, taken: ReadonlySet<string>, isFolder: boolean): string {
  const lower = new Set([...taken].map((n) => n.toLowerCase()));
  if (!lower.has(name.toLowerCase())) return name;
  const dot = name.lastIndexOf('.');
  const hasExt = !isFolder && dot > 0;
  const stem = hasExt ? name.slice(0, dot) : name;
  const ext = hasExt ? name.slice(dot) : '';
  for (let n = 1; ; n++) {
    const candidate = `${stem} (${n})${ext}`;
    if (!lower.has(candidate.toLowerCase())) return candidate;
  }
}

/**
 * Turns pasted items plus conflict choices into native transfer items.
 *
 * @param items - Items being pasted.
 * @param destFolder - Absolute destination folder.
 * @param destNames - Names already in the destination.
 * @param choices - Choice per conflicting source path (items without a conflict go straight in).
 * @returns Transfer items; skipped items are left out.
 */
export function buildTransferItems(
  items: ClipboardItem[],
  destFolder: string,
  destNames: ReadonlySet<string>,
  choices: ReadonlyMap<string, ConflictChoice>,
): TransferItem[] {
  const taken = new Set(destNames);
  const out: TransferItem[] = [];
  for (const it of items) {
    const choice = choices.get(it.path);
    if (choice === 'skip') continue;
    const name = choice === 'both' ? uniqueName(it.entry.name, taken, it.entry.kind === 'directory') : it.entry.name;
    taken.add(name);
    out.push({ source: it.path, destination: joinPath(destFolder, name), overwrite: choice === 'replace' });
  }
  return out;
}

/**
 * Noun for what conflicts, for "This photo is already here".
 *
 * @param entry - The incoming entry.
 * @returns "photo", "video", "folder" or "file".
 */
export function conflictNoun(entry: Pick<FileEntry, 'name' | 'kind'>): string {
  const kind = kindOf(entry);
  if (kind === 'folder') return 'folder';
  if (kind === 'image') return 'photo';
  if (kind === 'video') return 'video';
  return 'file';
}
