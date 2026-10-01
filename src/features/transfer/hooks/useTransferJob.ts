import type { TransferItem, TransferMode } from 'pandora-core';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cancelTransfer, rescanAfter, startTransfer, transferStatus } from '../services/transferService';
import type { TransferProgress } from '../types';

/** How often progress is read while a job runs, in ms. */
const POLL_MS = 150;

/** Result of a finished job. */
export interface TransferResult {
  done: number;
  failed: number;
  cancelled: boolean;
}

/**
 * Runs one native transfer at a time and reports its progress.
 *
 * @returns `progress` (null when idle), `run(items, mode)` resolving when the job ends, and
 *   `cancel()` for the running job.
 */
export function useTransferJob() {
  const [progress, setProgress] = useState<TransferProgress | null>(null);
  const jobId = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stopPolling, []);

  const run = useCallback(
    (items: TransferItem[], mode: TransferMode) =>
      new Promise<TransferResult>((resolve) => {
        const id = startTransfer(items, mode);
        jobId.current = id;
        setProgress({ fraction: 0, itemsDone: 0, itemsTotal: items.length, currentName: '' });
        timer.current = setInterval(() => {
          const s = transferStatus(id);
          const fraction = s.bytesTotal > 0 ? s.bytesDone / s.bytesTotal : s.itemsTotal > 0 ? s.itemsDone / s.itemsTotal : 1;
          setProgress({ fraction: Math.min(1, fraction), itemsDone: s.itemsDone, itemsTotal: s.itemsTotal, currentName: s.currentName });
          if (s.state === 'running') return;
          stopPolling();
          jobId.current = null;
          setProgress(null);
          rescanAfter(items, s.errors, mode);
          const failed = s.errors.filter((e) => e !== 0).length;
          resolve({ done: items.length - failed, failed, cancelled: s.state === 'cancelled' });
        }, POLL_MS);
      }),
    [],
  );

  const cancel = useCallback(() => {
    if (jobId.current) cancelTransfer(jobId.current);
  }, []);

  return { progress, run, cancel };
}
