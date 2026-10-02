import type { TransferJobSpec } from 'pandora-core';
import { useCallback, useState } from 'react';

import { refreshJobs, waitForJob } from '../services/jobStore';
import { cancelTransfer, enqueueTransfer, pauseTransfer, resumeTransfer } from '../services/transferService';
import type { TransferProgress } from '../types';
import { fileCounts, jobFraction, jobOutcome } from '../utils/jobs';
import { useTransferJobById } from './useTransferJobs';

/** Result of a finished job. */
export interface TransferResult {
  /** Items fully done. */
  done: number;
  /** Files done, counting inside folders; a cancel keeps these. */
  filesDone: number;
  failed: number;
  cancelled: boolean;
}

/**
 * Queues one transfer at a time from a screen and follows it. The job itself lives in the native
 * queue, so it keeps going (and is reported) if the screen goes away.
 *
 * @returns `progress` (null when idle), `run(spec)` resolving when the job ends, `cancel()` and
 *   `togglePause()` (pauses a running or waiting job, resumes a paused one).
 */
export function useTransferJob() {
  const [jobId, setJobId] = useState<string | null>(null);
  const job = useTransferJobById(jobId);

  const run = useCallback(async (spec: TransferJobSpec): Promise<TransferResult> => {
    const id = enqueueTransfer(spec);
    setJobId(id);
    const finished = await waitForJob(id);
    setJobId(null);
    const { ok, failed } = jobOutcome(finished);
    return { done: ok, filesDone: fileCounts(finished).done, failed, cancelled: finished.state === 'cancelled' };
  }, []);

  const cancel = useCallback(() => {
    if (!jobId) return;
    cancelTransfer(jobId);
    refreshJobs();
  }, [jobId]);

  const paused = job?.state === 'paused';
  const togglePause = useCallback(() => {
    if (!jobId) return;
    (paused ? resumeTransfer : pauseTransfer)(jobId);
    refreshJobs();
  }, [jobId, paused]);

  const progress: TransferProgress | null = jobId
    ? {
        fraction: job ? jobFraction(job) : 0,
        itemsDone: job?.itemsDone ?? 0,
        itemsTotal: job?.spec.items.length ?? 0,
        currentName: job?.currentName ?? '',
        state: job?.state ?? 'queued',
      }
    : null;

  return { progress, run, cancel, togglePause };
}
