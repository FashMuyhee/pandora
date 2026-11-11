/** Thin wrappers over the native transfer queue, plus what to report once a job finishes. */

import { getPandoraCore, getStorageAccess, type TransferItem, type TransferJob, type TransferJobSpec, type TransferMode, type TransferProgress } from 'pandora-core';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';

import { ensureNotificationPermission } from './notificationPermission';

/**
 * Queues a copy or move. Jobs run natively, one at a time, in order; the foreground service keeps
 * them going in the background and shows their progress notification.
 *
 * @param spec - Items (conflicts already resolved), mode and the labels shown in Operations.
 * @returns The job id.
 */
export function enqueueTransfer(spec: TransferJobSpec): string {
  const id = getPandoraCore().enqueueTransfer(spec);
  ensureNotificationPermission();
  getStorageAccess().startTransferService();
  return id;
}

/** @returns Every job the native queue knows, newest first. */
export function listTransfers(): TransferJob[] {
  return getPandoraCore().listTransfers();
}

/**
 * Every job's progress without its item list: cheap enough to poll several times a second, even
 * while a job of thousands of files runs.
 *
 * @returns Progress per job, in `listTransfers` order.
 */
export function listTransferProgress(): TransferProgress[] {
  return getPandoraCore().listTransferProgress();
}

/**
 * @param jobId - Job from `enqueueTransfer`.
 * @returns The job, or undefined once removed.
 */
export function getTransfer(jobId: string): TransferJob | undefined {
  return getPandoraCore().getTransfer(jobId);
}

/** @param jobId - Running job (holds the queue) or waiting job (steps aside). */
export function pauseTransfer(jobId: string): void {
  getPandoraCore().pauseTransfer(jobId);
}

/** @param jobId - Paused job; it continues, or waits its turn if it never started. */
export function resumeTransfer(jobId: string): void {
  getPandoraCore().resumeTransfer(jobId);
}

/** @param jobId - Job to stop; the interrupted item is cleaned up natively. */
export function cancelTransfer(jobId: string): void {
  getPandoraCore().cancelTransfer(jobId);
}

/** @param jobId - Waiting or finished job to forget. */
export function removeTransfer(jobId: string): void {
  getPandoraCore().removeTransfer(jobId);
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
  if (ok.length === 0) return;
  notifyFileChanges({ added: ok.map((i) => i.destination), removed: mode === 'move' ? ok.map((i) => i.source) : [] });
}
