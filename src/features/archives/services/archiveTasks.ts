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
 * Polls a task until it finishes.
 *
 * @param id - Task id from `startExtract` / `startCompress`.
 * @param onProgress - Called with every snapshot while it runs.
 * @returns The task handle.
 */
function follow(id: string, onProgress: (task: ArchiveTask) => void): RunningTask {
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
  const task = follow(getArchives().startExtract(spec), onProgress);
  void task.done.then((t) => {
    // Into its own folder: just that folder; straight into a folder: re-read the whole folder.
    if (t.state === 'done' && t.outputPath) notifyFileChanges({ added: [t.outputPath] });
  });
  return task;
}

/**
 * Starts creating an archive; the archive is reported once it exists.
 *
 * @param spec - Sources, destination, format, level and password.
 * @param onProgress - Progress callback.
 * @returns The task handle.
 */
export function startCompress(spec: CompressSpec, onProgress: (task: ArchiveTask) => void): RunningTask {
  const task = follow(getArchives().startCompress(spec), onProgress);
  void task.done.then((t) => {
    if (t.state === 'done' && t.outputPath) notifyFileChanges({ added: [t.outputPath] });
  });
  return task;
}
