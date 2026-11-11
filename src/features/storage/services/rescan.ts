/** Deciding when to walk storage again, shared by Home (on focus) and the app (on resume). */

import { listTransferProgress } from '@/features/transfer/services/transferService';
import { isFinished } from '@/features/transfer/utils/jobs';

import type { CachedScan } from '../types';
import { isScanFresh, readCachedScan, runningScan, scanStorage } from '../utils/storageIndex';

/**
 * Shortest pause between two walks started by live file changes. A walk stats every file through
 * Android's FUSE layer, so a burst of downloads must not chain walks back to back.
 */
const LIVE_GAP_MS = 8000;

/** Whether this process has already forced its once-per-launch walk. */
let launchScanDone = false;
/** A live change arrived while a walk ran (or too soon after one); one more walk is due. */
let liveQueued = false;

/** True while a copy/move is running, so a walk would fight it for the disk. */
const transferBusy = () => listTransferProgress().some((job) => !isFinished(job));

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
  // The one full walk per launch also catches files other apps rewrote in place, which the
  // quicker refreshes (unchanged folders kept as they were) can miss.
  return scanStorage(root, 'full');
}

/**
 * Brings the index and totals up to date after files changed outside the app while it is open
 * (a WhatsApp download, a new photo). Runs right away when idle; while a walk runs, or just after
 * one, it queues exactly one follow-up walk so the change is never lost and bursts don't chain.
 *
 * @param root - Volume root to walk.
 */
export function rescanForLiveChange(root: string): void {
  if (liveQueued) return;
  const running = runningScan();
  const sinceLast = Date.now() - (readCachedScan()?.at ?? 0);
  if (!running && sinceLast >= LIVE_GAP_MS) {
    rescanIfStale(root)?.catch(() => undefined);
    return;
  }
  liveQueued = true;
  const wait = running ? running.then(() => LIVE_GAP_MS, () => LIVE_GAP_MS) : Promise.resolve(LIVE_GAP_MS - sinceLast);
  void wait.then((ms) =>
    setTimeout(() => {
      liveQueued = false;
      rescanIfStale(root)?.catch(() => undefined);
    }, ms),
  );
}
