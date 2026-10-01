/** Labels and summaries for trashed items. Pure functions, no React. */

import type { EntryKind as FileEntryKind } from 'pandora-core';

import { kindOf, type FileKind } from '@/lib/files';
import { formatDate, plural } from '@/lib/format';

import { DAY_MS } from '../constants';
import type { TrashItem } from '../types';

/** How urgent an item's auto-delete is, for colouring. */
export type CountdownTone = 'calm' | 'soon' | 'urgent';

/**
 * When an item will be deleted for good (Trash artboard copy).
 *
 * @param deletedAtMs - When it was trashed.
 * @param retentionDays - Auto-delete period; 0 = never.
 * @param now - Reference "now" (injectable for tests).
 * @returns `label` ("Deletes in 12 days", "Deletes tomorrow", "Deletes tonight",
 *   "Kept until you delete it") and `tone` (urgent ≤ 1 day, soon ≤ 3 days).
 */
export function countdown(deletedAtMs: number, retentionDays: number, now = Date.now()): { label: string; tone: CountdownTone } {
  if (retentionDays === 0) return { label: 'Kept until you delete it', tone: 'calm' };
  const left = retentionDays - Math.floor((now - deletedAtMs) / DAY_MS);
  if (left <= 0) return { label: 'Deletes tonight', tone: 'urgent' };
  if (left === 1) return { label: 'Deletes tomorrow', tone: 'urgent' };
  return { label: `Deletes in ${left} days`, tone: left <= 3 ? 'soon' : 'calm' };
}

/**
 * "Deleted 09:14" / "Deleted Yesterday" / "Deleted 28 Sep".
 *
 * @param deletedAtMs - When it was trashed.
 * @returns The short date used in trash rows.
 */
export function deletedWhen(deletedAtMs: number): string {
  return formatDate(deletedAtMs);
}

/** Category of a trashed item for the breakdown bar. */
export type TrashCategory = 'photos' | 'videos' | 'archives' | 'documents' | 'other';

const CATEGORY_OF: Partial<Record<FileKind, TrashCategory>> = {
  image: 'photos',
  video: 'videos',
  archive: 'archives',
  pdf: 'documents',
  sheet: 'documents',
  doc: 'documents',
};

/**
 * Bytes per category, for the coloured bar on the trash card.
 *
 * @param items - Trashed items.
 * @returns Category → bytes (categories with nothing are 0).
 */
export function trashBreakdown(items: TrashItem[]): Record<TrashCategory, number> {
  const out: Record<TrashCategory, number> = { photos: 0, videos: 0, archives: 0, documents: 0, other: 0 };
  for (const it of items) out[CATEGORY_OF[kindOf(it)] ?? 'other'] += it.size;
  return out;
}

/**
 * Counts of item types as phrases: ["6 photos", "1 video", "3 files"].
 *
 * @param items - Anything with a name and kind.
 * @returns Non-empty parts in photos, videos, folders, files order.
 */
export function mixParts(items: { name: string; kind: FileEntryKind }[]): string[] {
  let photos = 0;
  let videos = 0;
  let folders = 0;
  for (const it of items) {
    const k = kindOf(it);
    if (k === 'image') photos++;
    else if (k === 'video') videos++;
    else if (k === 'folder') folders++;
  }
  const files = items.length - photos - videos - folders;
  return [photos && plural(photos, 'photo'), videos && plural(videos, 'video'), folders && plural(folders, 'folder'), files && plural(files, 'file')].filter(
    (p): p is string => !!p,
  );
}

/**
 * Mix of item types: "6 photos · 1 video · 3 files".
 *
 * @param items - Anything with a name and kind.
 * @returns The summary (parts with zero items are omitted).
 */
export function trashMix(items: { name: string; kind: FileEntryKind }[]): string {
  return mixParts(items).join(' · ');
}

/**
 * Folder an item came from, relative to its volume ("DCIM / Camera").
 *
 * @param originalPath - Where it was.
 * @param volumeRoot - Root of its volume.
 * @returns The parent folder as a breadcrumb, or "Internal storage" at the root.
 */
export function fromFolder(originalPath: string, volumeRoot: string): string {
  const parent = originalPath.slice(0, originalPath.lastIndexOf('/'));
  const rel = parent.startsWith(volumeRoot) ? parent.slice(volumeRoot.length) : parent;
  const parts = rel.split('/').filter(Boolean);
  return parts.length ? parts.join(' / ') : 'Internal storage';
}
