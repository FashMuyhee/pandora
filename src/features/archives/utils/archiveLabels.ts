/** Copy for archive screens and sheets. Pure, no React. */

import type { ArchiveInfo, ArchiveTask } from 'pandora-core';

import { formatBytes, formatCount, plural } from '@/lib/format';

import { TASK_ERRORS } from '../constants';

/**
 * "ZIP · Deflate", "7z · AES-256", "TAR.GZ".
 *
 * @param info - Archive details.
 * @returns The format chip label.
 */
export function formatChip(info: Pick<ArchiveInfo, 'format' | 'method' | 'encryption'>): string {
  const format = info.format === '7z' ? '7z' : info.format.toUpperCase();
  const detail = info.encryption || (info.format === 'zip' || info.format === '7z' ? info.method : '');
  return detail ? `${format} · ${detail}` : format;
}

/**
 * Progress fraction of a task, by bytes (by entries when there are no bytes).
 *
 * @param task - Task snapshot, or null.
 * @returns 0–1.
 */
export function taskFraction(task: ArchiveTask | null): number {
  if (!task) return 0;
  if (task.bytesTotal > 0) return Math.min(task.bytesDone / task.bytesTotal, 1);
  return task.entriesTotal > 0 ? task.entriesDone / task.entriesTotal : 0;
}

/**
 * Message for a failed task.
 *
 * @param task - The failed task.
 * @returns A sentence for a toast.
 */
export function taskErrorMessage(task: Pick<ArchiveTask, 'error'>): string {
  return TASK_ERRORS[task.error] ?? TASK_ERRORS.io!;
}

/**
 * "Extracting… 312 / 1,286".
 *
 * @param task - Running task, or null before the first poll.
 * @returns The working label for the primary button.
 */
export function extractingLabel(task: ArchiveTask | null): string {
  if (!task || task.entriesTotal === 0) return 'Extracting…';
  return `Extracting… ${formatCount(task.entriesDone)} / ${formatCount(task.entriesTotal)}`;
}

/**
 * Header line of the archive browser: "9 items · 612 MB · 574 MB packed".
 *
 * @param items - Rows in the folder.
 * @param size - Bytes once extracted.
 * @param packed - Bytes inside the archive.
 * @returns The summary.
 */
export function archiveSummary(items: number, size: number, packed: number): string {
  const parts = [plural(items, 'item'), formatBytes(size)];
  if (packed > 0 && packed < size) parts.push(`${formatBytes(packed)} packed`);
  return parts.join(' · ');
}
