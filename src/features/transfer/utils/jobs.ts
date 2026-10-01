/** Labels and maths for transfer jobs. Pure functions, no React. */

import type { TransferJob } from 'pandora-core';

import { displayPath } from '@/features/access/utils/volumes';
import { basename, ERRNO } from '@/lib/files';
import { plural } from '@/lib/format';

/**
 * @param job - A queued job.
 * @returns True once it is done or cancelled.
 */
export function isFinished(job: Pick<TransferJob, 'state'>): boolean {
  return job.state === 'done' || job.state === 'cancelled';
}

/**
 * Fraction complete, by bytes (by items when there are no bytes to count).
 *
 * @param job - A queued job.
 * @returns 0–1.
 */
export function jobFraction(job: TransferJob): number {
  const items = job.spec.items.length;
  if (job.bytesTotal > 0) return Math.min(1, job.bytesDone / job.bytesTotal);
  if (items > 0) return Math.min(1, job.itemsDone / items);
  return isFinished(job) ? 1 : 0;
}

/**
 * Friendly folder label for routes.
 *
 * @param path - Absolute folder path.
 * @returns e.g. "Internal / Download / Invoices".
 */
export function prettyPath(path: string): string {
  return displayPath(path).replace(/\//g, ' / ');
}

/**
 * What a job acts on, for its title.
 *
 * @param paths - Source paths.
 * @returns The single item's name, or "12 items".
 */
export function itemsLabel(paths: string[]): string {
  return paths.length === 1 ? basename(paths[0]!) : plural(paths.length, 'item');
}

/**
 * Per-item outcome counts of a finished job.
 *
 * @param job - A finished job.
 * @returns `ok`, `failed` (real errors) and `cancelled` (never ran because the job stopped).
 */
export function jobOutcome(job: TransferJob): { ok: number; failed: number; cancelled: number } {
  let ok = 0;
  let failed = 0;
  let cancelled = 0;
  for (const e of job.errors) {
    if (e === 0) ok++;
    else if (e === ERRNO.ECANCELED) cancelled++;
    else failed++;
  }
  return { ok, failed, cancelled };
}
