/**
 * Archive work outside React: inspecting, running extract / compress tasks (polled until they
 * finish), and passwords remembered until Pandora is closed.
 */

import { getArchives, type ArchiveInfo, type ArchiveTask, type CompressSpec, type ExtractSpec } from 'pandora-core';

import { notifyFileChanges } from '@/features/storage/services/fileChanges';

import { TASK_POLL_MS } from '../constants';

/** Passwords the user chose to remember, by archive path; gone when the process ends. */
const passwords = new Map<string, string>();

/**
 * Remembers (or forgets, with '') an archive's password for this run of the app.
 *
 * @param path - Archive path.
 * @param password - The password that worked.
 */
export function rememberPassword(path: string, password: string): void {
  if (password) passwords.set(path, password);
  else passwords.delete(path);
}

/**
 * A remembered password.
 *
 * @param path - Archive path.
 * @returns The password, or '' when none is remembered.
 */
export function rememberedPassword(path: string): string {
  return passwords.get(path) ?? '';
}

/**
 * Lists an archive (off the JS thread).
 *
 * @param path - Archive path.
 * @param password - Password to try; '' for none.
 * @returns What the archive holds, or why it couldn't be read.
 */
export async function inspectArchive(path: string, password: string): Promise<ArchiveInfo> {
  try {
    return await getArchives().inspect(path, password);
  } catch {
    return { status: 'unreadable', format: '', method: '', encryption: '', namesEncrypted: false, entries: [], size: 0 };
  }
}

/** A running task: its id and a promise of the final snapshot. */
export interface RunningTask {
  id: string;
  done: Promise<ArchiveTask>;
  cancel: () => void;
}

/**
 * Polls a task until it finishes (archive tasks and vault import / export share the queue).
 *
 * @param id - Task id from `startExtract` / `startCompress` / the vault.
 * @param onProgress - Called with every snapshot while it runs.
 * @returns The task handle.
 */
export function followTask(id: string, onProgress: (task: ArchiveTask) => void): RunningTask {
  const archives = getArchives();
  const done = new Promise<ArchiveTask>((resolve) => {
    const timer = setInterval(() => {
      const task = archives.getTask(id);
      if (!task) {
        clearInterval(timer);
        resolve({ state: 'failed', entriesDone: 0, entriesTotal: 0, bytesDone: 0, bytesTotal: 0, currentName: '', outputPath: '', skipped: 0, error: 'io' });
        return;
      }
      onProgress(task);
      if (task.state === 'running') return;
      clearInterval(timer);
      resolve(task);
    }, TASK_POLL_MS);
  });
  return { id, done, cancel: () => archives.cancelTask(id) };
}

/**
 * Starts extracting. When it finishes, the new files are reported so search, Home and the
 * gallery see them.
 *
 * @param spec - What to extract and where.
 * @param onProgress - Progress callback.
 * @returns The task handle.
 */
export function startExtract(spec: ExtractSpec, onProgress: (task: ArchiveTask) => void): RunningTask {
  const task = followTask(getArchives().startExtract(spec), onProgress);
  void task.done.then((t) => {
    // Into its own folder: just that folder; straight into a folder: re-read the whole folder.
    if (t.state === 'done' && t.outputPath) notifyFileChanges({ added: [t.outputPath] });
  });
  return task;
}

/**
 * Runs several extractions of one archive back to back (Ask: one run per chosen clash policy),
 * as one task: progress adds up, Cancel stops the current run and the rest.
 *
 * @param specs - Runs in order.
 * @param onProgress - Combined progress.
 * @returns One handle for all of them.
 */
export function startExtractRuns(specs: ExtractSpec[], onProgress: (task: ArchiveTask) => void): RunningTask {
  let current: RunningTask | null = null;
  let cancelled = false;
  const totals = { entriesDone: 0, bytesDone: 0, skipped: 0 };
  const done = (async (): Promise<ArchiveTask> => {
    let last: ArchiveTask | null = null;
    for (const spec of specs) {
      if (cancelled) break;
      current = startExtract(spec, (t) =>
        onProgress({ ...t, entriesDone: totals.entriesDone + t.entriesDone, bytesDone: totals.bytesDone + t.bytesDone, skipped: totals.skipped + t.skipped }),
      );
      last = await current.done;
      totals.entriesDone += last.entriesDone;
      totals.bytesDone += last.bytesDone;
      totals.skipped += last.skipped;
      if (last.state !== 'done') break;
    }
    const base: ArchiveTask = last ?? { state: 'done', entriesDone: 0, entriesTotal: 0, bytesDone: 0, bytesTotal: 0, currentName: '', outputPath: '', skipped: 0, error: '' };
    return { ...base, ...totals, state: cancelled ? 'cancelled' : base.state };
  })();
  return {
    id: 'runs',
    done,
    cancel: () => {
      cancelled = true;
      current?.cancel();
    },
  };
}

/**
 * Starts creating an archive; the archive is reported once it exists.
 *
 * @param spec - Sources, destination, format, level and password.
 * @param onProgress - Progress callback.
 * @returns The task handle.
 */
export function startCompress(spec: CompressSpec, onProgress: (task: ArchiveTask) => void): RunningTask {
  const task = followTask(getArchives().startCompress(spec), onProgress);
  void task.done.then((t) => {
    if (t.state === 'done' && t.outputPath) notifyFileChanges({ added: [t.outputPath] });
  });
  return task;
}
