import type { ArchiveTask } from 'pandora-core';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { Phase } from '@/components/ui/PhaseButton';

import type { RunningTask } from '../services/archiveTasks';

/**
 * Drives one extract or compress task for a sheet or screen: phase for the primary button,
 * live progress, and cancel. Cancels the task if the component goes away mid-run.
 *
 * @returns `phase`, `task` (latest snapshot), `run(start)` (resolves with the final snapshot),
 *   `cancel()` and `reset()`.
 */
export function useArchiveTask() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [task, setTask] = useState<ArchiveTask | null>(null);
  const running = useRef<RunningTask | null>(null);

  useEffect(() => () => running.current?.cancel(), []);

  const run = useCallback(async (start: (onProgress: (t: ArchiveTask) => void) => RunningTask): Promise<ArchiveTask> => {
    setPhase('working');
    setTask(null);
    const handle = start(setTask);
    running.current = handle;
    const final = await handle.done;
    running.current = null;
    setTask(final);
    setPhase(final.state === 'done' ? 'done' : 'idle');
    return final;
  }, []);

  const cancel = useCallback(() => running.current?.cancel(), []);
  const reset = useCallback(() => {
    setPhase('idle');
    setTask(null);
  }, []);

  return { phase, task, run, cancel, reset };
}
