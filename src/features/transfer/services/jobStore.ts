/**
 * JS mirror of the native transfer queue. Polls while a job can make progress, reports each
 * finished job exactly once (rescan + anyone awaiting it), and feeds `useTransferJobs`.
 */

import type { TransferJob } from 'pandora-core';

import { isFinished } from '../utils/jobs';
import { listTransfers, rescanAfter } from './transferService';

/** How often the queue is read while something runs, in ms. */
const POLL_MS = 250;

let jobs: TransferJob[] = [];
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();
const waiters = new Map<string, (job: TransferJob) => void>();
/** Finished jobs already reported. */
const settled = new Set<string>();

/** Re-reads the queue, settles newly finished jobs and starts or stops polling. */
export function refreshJobs(): void {
  jobs = listTransfers();
  for (const job of jobs) {
    if (!isFinished(job) || settled.has(job.id)) continue;
    settled.add(job.id);
    rescanAfter(job.spec.items, job.errors, job.spec.mode);
    waiters.get(job.id)?.(job);
    waiters.delete(job.id);
  }
  const active = jobs.some((j) => j.state === 'running' || j.state === 'queued');
  if (active && !timer) timer = setInterval(refreshJobs, POLL_MS);
  if (!active && timer) {
    clearInterval(timer);
    timer = null;
  }
  listeners.forEach((l) => l());
}

/**
 * Resolves when a job finishes (done or cancelled).
 *
 * @param jobId - Job from `enqueueTransfer`.
 * @returns The finished job.
 */
export function waitForJob(jobId: string): Promise<TransferJob> {
  return new Promise((resolve) => {
    waiters.set(jobId, resolve);
    refreshJobs();
  });
}

/**
 * Subscribes to queue changes (for `useSyncExternalStore`). The first subscriber triggers a read.
 *
 * @param listener - Called after every refresh.
 * @returns Unsubscribe.
 */
export function subscribeJobs(listener: () => void): () => void {
  listeners.add(listener);
  if (listeners.size === 1) queueMicrotask(refreshJobs);
  return () => listeners.delete(listener);
}

/** @returns The latest snapshot, newest first. */
export function jobsSnapshot(): TransferJob[] {
  return jobs;
}
