/** Labels for the Operations and Job detail screens. Pure functions, no React. */

import type { TransferJob, TransferMode } from 'pandora-core';

import { fileCounts, jobOutcome } from '@/features/transfer/utils/jobs';
import { formatBytes, formatCount, formatDate, plural } from '@/lib/format';

const VERBS: Record<TransferMode, { base: string; ing: string; past: string }> = {
  copy: { base: 'Copy', ing: 'Copying', past: 'Copied' },
  move: { base: 'Move', ing: 'Moving', past: 'Moved' },
};

/**
 * @param mode - Copy or move.
 * @param form - "base" (Copy), "ing" (Copying) or "past" (Copied).
 * @returns The verb for job titles.
 */
export function jobVerb(mode: TransferMode, form: 'base' | 'ing' | 'past'): string {
  return VERBS[mode][form];
}

/**
 * @param bytesPerSecond - Transfer speed.
 * @returns e.g. "38.2 MB/s", or "—" when unknown.
 */
export function formatSpeed(bytesPerSecond: number): string {
  return bytesPerSecond > 0 ? `${formatBytes(bytesPerSecond)}/s` : '—';
}

/**
 * @param ms - A duration.
 * @returns "12 s", "1 min 48 s" or "2 h 5 min".
 */
export function formatDuration(ms: number): string {
  const secs = Math.max(0, Math.round(ms / 1000));
  if (secs < 60) return `${secs} s`;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return `${mins} min ${secs % 60} s`;
  return `${Math.floor(mins / 60)} h ${mins % 60} min`;
}

/**
 * Time left at the current speed.
 *
 * @param job - A running job.
 * @returns "1:23", or "—" before the speed is known.
 */
export function formatEta(job: TransferJob): string {
  if (job.speed <= 0) return '—';
  const secs = Math.max(0, Math.round((job.bytesTotal - job.bytesDone) / job.speed));
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}

/**
 * @param job - Any job.
 * @returns "Internal / DCIM → SD card / Backup".
 */
export function jobRoute(job: TransferJob): string {
  return `${job.spec.from} → ${job.spec.to}`;
}

/**
 * @param path - A route label like "SD card / Backup / Camera".
 * @returns Its last segment ("Camera").
 */
export function routeTail(path: string): string {
  return path.slice(path.lastIndexOf(' / ') + 3) || path;
}

/**
 * Row text for a finished job.
 *
 * @param job - A done or cancelled job.
 * @returns `name` ("Copied 41 of 44 to Backup"), `meta` ("3 failed · 18:32") and `tone`.
 */
export function finishedLine(job: TransferJob): { name: string; meta: string; tone: 'ok' | 'bad' | 'muted' } {
  const total = job.spec.items.length;
  const { ok, failed } = jobOutcome(job);
  const when = formatDate(job.finishedAtMs);
  const to = routeTail(job.spec.to);
  if (job.state === 'cancelled') {
    const files = fileCounts(job);
    return {
      name: `${jobVerb(job.spec.mode, 'ing')} ${job.spec.title}`,
      meta: `Cancelled · ${formatCount(files.done)} of ${plural(files.total, 'file')} · ${when}`,
      tone: 'muted',
    };
  }
  const verb = jobVerb(job.spec.mode, 'past');
  if (failed > 0) return { name: `${verb} ${ok} of ${total} to ${to}`, meta: `${failed} failed · ${when}`, tone: 'bad' };
  return { name: `${verb} ${job.spec.title} to ${to}`, meta: `Done · ${formatBytes(job.bytesTotal)} · ${when}`, tone: 'ok' };
}

/**
 * Header summary for the Operations screen.
 *
 * @param counts - How many jobs are running, queued and paused.
 * @returns "1 running · 2 queued · 1 paused", or "All caught up".
 */
export function operationsSummary({ running, queued, paused }: { running: number; queued: number; paused: number }): string {
  const parts = [running && `${running} running`, queued && `${queued} queued`, paused && `${paused} paused`].filter(Boolean);
  return parts.length ? parts.join(' · ') : 'All caught up';
}

/**
 * Status line under the Job detail title.
 *
 * @param job - Any job.
 * @param fraction - Its progress, 0–1.
 * @returns e.g. "Finished with 3 errors · 18:32", "Running · 42%".
 */
export function jobStatus(job: TransferJob, fraction: number): string {
  if (job.state === 'running') return `Running · ${Math.floor(fraction * 100)}%`;
  if (job.state === 'paused') return `Paused · ${Math.floor(fraction * 100)}%`;
  if (job.state === 'queued') return 'Waiting in queue';
  const when = formatDate(job.finishedAtMs);
  if (job.state === 'cancelled') return `Cancelled · ${when}`;
  const { failed } = jobOutcome(job);
  return failed ? `Finished with ${plural(failed, 'error')} · ${when}` : `Finished · ${when}`;
}

/** @returns Midnight today, in ms. */
export function startOfToday(): number {
  return new Date().setHours(0, 0, 0, 0);
}
