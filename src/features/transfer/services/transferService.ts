/** Starts, polls and cancels native copy / move jobs, and reports what changed afterwards. */

import { getPandoraCore, type TransferItem, type TransferMode, type TransferStatus } from 'pandora-core';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';

/**
 * Starts a background copy or move.
 *
 * @param items - What goes where (conflicts already resolved).
 * @param mode - Copy or move.
 * @returns A job id for `transferStatus` / `cancelTransfer`.
 */
export function startTransfer(items: TransferItem[], mode: TransferMode): string {
  return getPandoraCore().startTransfer(items, mode);
}

/**
 * @param jobId - Job from `startTransfer`.
 * @returns Its live status.
 */
export function transferStatus(jobId: string): TransferStatus {
  return getPandoraCore().transferStatus(jobId);
}

/**
 * Asks a job to stop; the interrupted item is cleaned up natively.
 *
 * @param jobId - Job from `startTransfer`.
 */
export function cancelTransfer(jobId: string): void {
  getPandoraCore().cancelTransfer(jobId);
}

/**
 * Reports finished items: new copies appear in galleries and search, moved sources disappear.
 *
 * @param items - The job's items.
 * @param errors - The job's per-item errnos.
 * @param mode - Copy or move.
 */
export function rescanAfter(items: TransferItem[], errors: number[], mode: TransferMode): void {
  const ok = items.filter((_, i) => errors[i] === 0);
  notifyFileChanges({ added: ok.map((i) => i.destination), removed: mode === 'move' ? ok.map((i) => i.source) : [] });
}
