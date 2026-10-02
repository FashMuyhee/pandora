/**
 * The duplicate scan, kept outside React so it survives leaving the Duplicates screen. The scan
 * runs natively; this polls it, keeps the result, and drops copies Pandora removes afterwards.
 */

import { getPandoraCore, type DuplicateScan } from 'pandora-core';

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';

import { DUPLICATE_MIN_BYTES, SCAN_POLL_MS } from '../constants';
import { pruneGroups } from '../utils/duplicates';

/** What the screen shows. */
export interface ScanSnapshot {
  /** Null before the first scan. */
  scan: DuplicateScan | null;
  /** Files came back (e.g. Undo) since the scan; a rescan would find more. */
  stale: boolean;
  /** When the last scan finished (ms), or null. */
  finishedAt: number | null;
}

let snapshot: ScanSnapshot = { scan: null, stale: false, finishedAt: null };
let scanId: string | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
const listeners = new Set<() => void>();

function set(next: Partial<ScanSnapshot>) {
  snapshot = { ...snapshot, ...next };
  listeners.forEach((l) => l());
}

function stopPolling() {
  if (timer) clearInterval(timer);
  timer = null;
}

function poll() {
  if (!scanId) return;
  const scan = getPandoraCore().getDuplicateScan(scanId);
  if (!scan) return stopPolling();
  if (scan.state === 'running') return set({ scan });
  stopPolling();
  set({ scan, finishedAt: scan.state === 'done' ? Date.now() : snapshot.finishedAt });
}

// Copies trashed or deleted anywhere in the app drop out; anything coming back marks the result stale.
subscribeFileChanges(({ removed, added }) => {
  const scan = snapshot.scan;
  if (!scan || scan.state !== 'done') return;
  const gone = new Set(removed);
  set({ scan: { ...scan, groups: pruneGroups(scan.groups, gone) }, stale: snapshot.stale || added.length > 0 });
});

/**
 * Starts a scan of `root` (cancelling one in progress).
 *
 * @param root - Storage root to scan (must be covered by the name index).
 */
export function startScan(root: string): void {
  const core = getPandoraCore();
  if (scanId && snapshot.scan?.state === 'running') core.cancelDuplicateScan(scanId);
  scanId = core.startDuplicateScan(root, DUPLICATE_MIN_BYTES);
  set({ scan: core.getDuplicateScan(scanId) ?? null, stale: false });
  stopPolling();
  timer = setInterval(poll, SCAN_POLL_MS);
}

/** Stops the running scan (it ends as cancelled). */
export function cancelScan(): void {
  if (scanId) getPandoraCore().cancelDuplicateScan(scanId);
}

/**
 * Subscribes to scan updates (for `useSyncExternalStore`).
 *
 * @param listener - Called after every change.
 * @returns Unsubscribe.
 */
export function subscribeScan(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current snapshot (stable between changes). */
export const scanSnapshot = (): ScanSnapshot => snapshot;
