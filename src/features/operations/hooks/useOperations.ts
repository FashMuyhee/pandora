import type { TransferJob } from 'pandora-core';

import { useTransferJobs } from '@/features/transfer/hooks/useTransferJobs';
import { refreshJobs } from '@/features/transfer/services/jobStore';
import { cancelTransfer, pauseTransfer, removeTransfer, resumeTransfer } from '@/features/transfer/services/transferService';
import { isFinished } from '@/features/transfer/utils/jobs';

import { operationsSummary, startOfToday } from '../utils/operationsFormat';

/** Runs a queue action, then re-reads the queue so the screen updates at once. */
const act = (fn: (id: string) => void) => (id: string) => {
  fn(id);
  refreshJobs();
};

/**
 * State and actions for the Operations screen (OperationsQueue artboard).
 *
 * - `active`: the job holding the queue (running, or paused after it started).
 * - `queued`: waiting jobs in the order they will run.
 * - `paused`: jobs paused before they started (they step aside).
 * - `finished`: jobs that ended today.
 *
 * @returns The job groups, a header `summary`, `allLabel` ("Pause all" / "Resume all" / null)
 *   and the actions `toggle`, `cancel`, `remove`, `resume` and `toggleAll`.
 */
export function useOperations() {
  const jobs = useTransferJobs();
  const active = jobs.find((j) => j.state === 'running') ?? jobs.find((j) => j.state === 'paused' && j.startedAtMs > 0);
  const queued = jobs.filter((j) => j.state === 'queued').reverse();
  const paused = jobs.filter((j) => j.state === 'paused' && j !== active);
  const today = startOfToday();
  const finished = jobs.filter((j) => isFinished(j) && j.finishedAtMs >= today);

  const running = active?.state === 'running' ? 1 : 0;
  const pausedCount = paused.length + (active && !running ? 1 : 0);
  const pending = jobs.filter((j) => !isFinished(j));
  const allLabel = pending.length === 0 ? null : running || queued.length ? 'Pause all' : 'Resume all';

  const pause = act(pauseTransfer);

  /**
   * Takes a waiting job off the queue. It is cancelled and read back first, so whoever awaits it
   * (a folder's paste bar) settles instead of waiting forever for a job that no longer exists.
   */
  const remove = (id: string) => {
    cancelTransfer(id);
    refreshJobs();
    removeTransfer(id);
    refreshJobs();
  };
  const resume = act(resumeTransfer);

  /** Pauses everything that can run, or resumes everything paused. */
  const toggleAll = () => {
    const pausing = allLabel === 'Pause all';
    pending.filter((j) => (pausing ? j.state !== 'paused' : j.state === 'paused')).forEach((j) => (pausing ? pause : resume)(j.id));
  };

  return {
    active,
    queued,
    paused,
    finished,
    summary: operationsSummary({ running, queued: queued.length, paused: pausedCount }),
    allLabel,
    toggleAll,
    /** Pauses or resumes the active job. */
    toggle: (job: TransferJob) => (job.state === 'paused' ? resume : pause)(job.id),
    cancel: act(cancelTransfer),
    remove,
    resume,
  };
}
