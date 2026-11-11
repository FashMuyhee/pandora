/**
 * Module-level coordination of the storage walk. One walk at a time across all screens: it
 * rebuilds the search index (saved to disk) and the category totals (cached in MMKV). A walk is
 * due when the last one is old or when MediaStore says files changed since (in or outside the app).
 */

import { Paths } from 'expo-file-system';
import { getPandoraCore, getStorageAccess, type IndexInfo } from 'pandora-core';

import { uriToPath } from '@/lib/format';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import type { CachedScan } from '../types';

/** A scan or index older than this is rebuilt in the background. */
export const STALE_MS = 10 * 60 * 1000;

let inFlight: Promise<CachedScan> | null = null;
const scanListeners = new Set<(scan: CachedScan) => void>();
let loading: Promise<IndexInfo> | null = null;
/** What the core has in memory, as far as JS knows. */
let indexed: IndexInfo | null = null;

/** Where the core keeps the name index between launches. */
export const snapshotFile = () => `${uriToPath(Paths.document.uri)}/name-index.bin`;

/**
 * How a walk reads storage. `refresh` reads only folders changed since the loaded index (a
 * fraction of a second on a full phone); `full` reads every folder again (several seconds), which
 * also catches files other apps rewrote in place.
 */
export type ScanMode = 'refresh' | 'full';

/**
 * Walks storage under `root`, rebuilding the name index and category totals. Concurrent calls
 * share the running walk.
 *
 * @param root - Volume root to walk, e.g. "/storage/emulated/0".
 * @param mode - `refresh` (default) or `full`; see {@link ScanMode}.
 * @returns A promise of the new (also persisted) scan.
 */
export function scanStorage(root: string, mode: ScanMode = 'refresh'): Promise<CachedScan> {
  if (inFlight) return inFlight;
  // Read before walking: anything that changes during the walk makes the next check rescan.
  const generation = mediaGeneration();
  const core = getPandoraCore();
  // A refresh builds on the saved index, so it waits for the snapshot to be in memory.
  const walk = mode === 'full' ? core.indexStorage(root, snapshotFile()) : loadSearchIndex().then(() => core.refreshStorage(root, snapshotFile()));
  inFlight = walk
    .then((result) => {
      const cached: CachedScan = { at: Date.now(), root, scan: result, generation };
      writePersisted(keys.storageScan, cached);
      indexed = { root, entries: result.totalFiles + result.folders, builtAtMs: cached.at };
      scanListeners.forEach((l) => l(cached));
      return cached;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/**
 * Calls `listener` whenever a walk finishes, so screens showing totals update in place.
 *
 * @param listener - Receives the new scan.
 * @returns Unsubscribe.
 */
export function subscribeScans(listener: (scan: CachedScan) => void): () => void {
  scanListeners.add(listener);
  return () => scanListeners.delete(listener);
}

/**
 * @returns MediaStore's change counter for internal storage, or -1 when unknown.
 */
export function mediaGeneration(): number {
  try {
    return getStorageAccess().mediaGeneration();
  } catch {
    return -1;
  }
}

/**
 * Whether files changed since a scan, by MediaStore's counter. Unknown counters count as
 * unchanged, leaving it to the age check.
 *
 * @param generation - The counter stored with the scan.
 * @returns True when the counter has moved since.
 */
export function changedSince(generation: number | undefined): boolean {
  if (generation === undefined || generation < 0) return false;
  const now = mediaGeneration();
  return now >= 0 && now !== generation;
}

/**
 * Loads the saved search index into memory (once per launch).
 *
 * @returns A promise of what was loaded (`entries` is 0 when there was no snapshot).
 */
export function loadSearchIndex(): Promise<IndexInfo> {
  loading ??= getPandoraCore()
    .loadIndex(snapshotFile())
    .then((info) => (indexed ??= info));
  return loading;
}

/**
 * Makes sure searches under `root` can use the index: loads the snapshot and rebuilds it in the
 * background when stale. On the very first run there is no snapshot, so it waits for the walk.
 *
 * @param root - Volume root searches will run under.
 * @returns A promise that resolves once a usable index is in memory.
 */
export async function ensureSearchIndex(root: string): Promise<IndexInfo> {
  const info = indexed ?? (await loadSearchIndex());
  const usable = info.entries > 0 && info.root === root;
  // The index comes from the same walk as the cached scan, so it shares its counter.
  const fresh = Date.now() - info.builtAtMs < STALE_MS && !changedSince(readCachedScan()?.generation);
  if (usable && fresh) return info;
  // A failed walk leaves search on the slower disk walk.
  const rebuild = scanStorage(root).catch(() => null);
  if (usable) return info;
  await rebuild;
  return indexed ?? info;
}

/**
 * @returns True while a storage walk (index rebuild) is running.
 */
export const isIndexing = () => inFlight !== null;

/**
 * @returns The walk in progress, or null when none is running.
 */
export const runningScan = (): Promise<CachedScan> | null => inFlight;

/**
 * @returns The last persisted scan, or null if none.
 */
export function readCachedScan(): CachedScan | null {
  return readPersisted<CachedScan | null>(keys.storageScan, null);
}

/**
 * Whether a cached scan can be shown without rescanning.
 *
 * @param cached - The persisted scan.
 * @param root - The volume root we want totals for.
 * @returns True when it is for `root`, recent, nothing changed since, and it has the preview
 *   fields newer builds expect.
 */
export function isScanFresh(cached: CachedScan | null, root: string): cached is CachedScan {
  // Scans cached before previews existed lack `latestPath`.
  const complete = cached?.scan.photos.latestPath !== undefined;
  return !!cached && complete && cached.root === root && Date.now() - cached.at < STALE_MS && !changedSince(cached.generation);
}
