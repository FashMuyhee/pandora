/** Deciding when to walk storage again, shared by Home (on focus) and the app (on resume). */

import { listTransfers } from '@/features/transfer/services/transferService';
import { isFinished } from '@/features/transfer/utils/jobs';

import type { CachedScan } from '../types';
import { isScanFresh, readCachedScan, scanStorage } from '../utils/storageIndex';

/** Whether this process has already forced its once-per-launch walk. */
let launchScanDone = false;

/** True while a copy/move is running, so a walk would fight it for the disk. */
const transferBusy = () => listTransfers().some((job) => !isFinished(job));

/**
 * Starts a background walk of `root` when the cached scan is old or files changed since it (in
 * or outside the app). Skipped while copies or moves run: they change files every moment, and
 * the walk would compete with them for the disk; the next focus or resume catches up.
 *
 * @param root - Volume root to walk.
 * @returns The running walk, or null when none was needed.
 */
export function rescanIfStale(root: string): Promise<CachedScan> | null {
  if (isScanFresh(readCachedScan(), root)) return null;
  if (transferBusy()) return null;
  return scanStorage(root);
}

/**
 * Forces one walk of `root` the first time the app starts, so files added since the last run
 * (by other apps, a download, or a computer over USB) show up almost immediately — the cached
 * scan still renders instantly and this refresh replaces it in place. After the first launch
 * walk it behaves like {@link rescanIfStale}. Skipped (and not counted) while a transfer runs.
 *
 * @param root - Volume root to walk.
 * @returns The running walk, or null when none was needed.
 */
export function rescanOnLaunch(root: string): Promise<CachedScan> | null {
  if (launchScanDone) return rescanIfStale(root);
  if (transferBusy()) return rescanIfStale(root);
  launchScanDone = true;
  return scanStorage(root);
}
