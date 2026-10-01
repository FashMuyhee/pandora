import type { TransferJob } from 'pandora-core';
import { useSyncExternalStore } from 'react';

import { jobsSnapshot, subscribeJobs } from '../services/jobStore';

/**
 * Live view of the native transfer queue; re-renders while jobs progress.
 *
 * @returns Every job, newest first.
 */
export function useTransferJobs(): TransferJob[] {
  return useSyncExternalStore(subscribeJobs, jobsSnapshot);
}

/**
 * Live view of one job.
 *
 * @param jobId - Job id, or null for none.
 * @returns The job, or undefined when unknown (or `jobId` is null).
 */
export function useTransferJobById(jobId: string | null): TransferJob | undefined {
  const jobs = useTransferJobs();
  return jobId ? jobs.find((j) => j.id === jobId) : undefined;
}
