/**
 * JS mirror of the native transfer queue. Polls while a job can make progress, reports each
 * finished job exactly once (rescan + anyone awaiting it), and feeds `useTransferJobs`.
 */

import type { TransferJob, TransferProgress } from 'pandora-core';
import { AppState } from 'react-native';

import { isFinished } from '../utils/jobs';
import { listTransferProgress, listTransfers, rescanAfter } from './transferService';

/** How often the queue is read while something runs, in ms. */
const POLL_MS = 250;
/** Slower reads while jobs are only paused (they can be resumed from the notification). */
const IDLE_POLL_MS = 1000;

let jobs: TransferJob[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();
const waiters = new Map<string, (job: TransferJob) => void>();
/** Finished jobs already reported. */
const settled = new Set<string>();

/** Whether a job's progress fields still match. */
function sameProgress(job: TransferJob, p: TransferProgress): boolean {
  return (
    job.state === p.state &&
    job.bytesDone === p.bytesDone &&
    job.bytesTotal === p.bytesTotal &&
    job.itemsDone === p.itemsDone &&
    job.filesDone === p.filesDone &&
    job.filesTotal === p.filesTotal &&
    job.currentName === p.currentName &&
    job.startedAtMs === p.startedAtMs &&
    job.finishedAtMs === p.finishedAtMs &&
    job.speed === p.speed
  );
}

/**
 * The queue as of now. Polls only read progress (no item lists, which can hold thousands of
 * paths) and merge it into the last full read; jobs that didn't move keep their object, so their
 * rows don't re-render. The full list is read again when jobs come or go, or one finishes (its
 * per-item errors are only in the full read).
 */
function readJobs(prev: TransferJob[]): TransferJob[] {
  const progress = listTransferProgress();
  const reshaped =
    progress.length !== prev.length || progress.some((p, i) => p.id !== prev[i]!.id || (isFinished(p) && !isFinished(prev[i]!)));
  if (reshaped) return listTransfers();
  let changed = false;
  const next = prev.map((job, i) => {
    const p = progress[i]!;
    if (sameProgress(job, p)) return job;
    changed = true;
    return { ...job, ...p };
  });
  return changed ? next : prev;
}

/** Re-reads the queue, settles newly finished jobs and starts or stops polling. */
export function refreshJobs(): void {
  const prev = jobs;
  jobs = readJobs(prev);
  for (const job of jobs) {
    if (!isFinished(job) || settled.has(job.id)) continue;
    settled.add(job.id);
    rescanAfter(job.spec.items, job.errors, job.spec.mode);
    waiters.get(job.id)?.(job);
    waiters.delete(job.id);
  }
  if (timer) clearTimeout(timer);
  timer = null;
  const moving = jobs.some((j) => j.state === 'running' || j.state === 'queued');
  const paused = jobs.some((j) => j.state === 'paused');
  if (moving || paused) timer = setTimeout(refreshJobs, moving ? POLL_MS : IDLE_POLL_MS);
  if (jobs !== prev) listeners.forEach((l) => l());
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

// Catch up on whatever happened while the app was in the background.
AppState.addEventListener('change', (state) => {
  if (state === 'active') refreshJobs();
});

/** @returns The latest snapshot, newest first. */
export function jobsSnapshot(): TransferJob[] {
  return jobs;
}
