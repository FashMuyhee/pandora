import { useTransferJobById } from '@/features/transfer/hooks/useTransferJobs';
import { refreshJobs } from '@/features/transfer/services/jobStore';
import { enqueueTransfer } from '@/features/transfer/services/transferService';
import { itemsLabel, jobFraction, jobOutcome } from '@/features/transfer/utils/jobs';
import { basename, ERRNO } from '@/lib/files';
import { replaceJob } from '@/lib/navigation';

import { problemFor, type Problem } from '../utils/problems';

/** A file that didn't make it, for the problem list. */
export interface ProblemFile extends Problem {
  name: string;
  /** Absolute source path. */
  path: string;
  /** Index into the job's items. */
  index: number;
  /** Never attempted because the job was stopped (not a real failure). */
  notReached: boolean;
}

/**
 * State and actions for the Job detail screen (JobDetail artboard).
 *
 * @param jobId - Job to show.
 * @returns `job` (undefined once removed), `fraction`, outcome counts, `problems` (failed and
 *   unfinished files) and `retry()` (queues the problem files as a new job and shows it; stopped
 *   items merge into whatever part of them was already copied).
 */
export function useJobDetail(jobId: string) {
  const job = useTransferJobById(jobId);
  const outcome = job ? jobOutcome(job) : { ok: 0, failed: 0, cancelled: 0 };
  const problems: ProblemFile[] = [];
  job?.errors.forEach((errno, index) => {
    if (errno === 0) return;
    const path = job.spec.items[index]!.source;
    problems.push({ ...problemFor(errno), name: basename(path), path, index, notReached: errno === ERRNO.ECANCELED });
  });

  const retry = () => {
    if (!job || problems.length === 0) return;
    // A cancel keeps what finished, so a stopped item may exist in part: merge into it.
    const items = problems.map((p) => {
      const item = job.spec.items[p.index]!;
      return p.notReached ? { ...item, overwrite: true } : item;
    });
    const id = enqueueTransfer({ ...job.spec, items, title: itemsLabel(items.map((i) => i.source)) });
    refreshJobs();
    replaceJob(id);
  };

  return { job, fraction: job ? jobFraction(job) : 0, ...outcome, problems, retry };
}
