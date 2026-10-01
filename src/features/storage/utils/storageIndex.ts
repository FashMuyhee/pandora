/**
 * Module-level coordination of the storage walk. One walk at a time across all screens: it
 * rebuilds the search index (saved to disk) and the category totals (cached in MMKV).
 */

import { Paths } from 'expo-file-system';
import { getPandoraCore, type IndexInfo } from 'pandora-core';

import { uriToPath } from '@/lib/format';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import type { CachedScan } from '../types';

/** A scan or index older than this is rebuilt in the background. */
export const STALE_MS = 10 * 60 * 1000;

let inFlight: Promise<CachedScan> | null = null;
let loading: Promise<IndexInfo> | null = null;
/** What the core has in memory, as far as JS knows. */
let indexed: IndexInfo | null = null;

/** Where the core keeps the name index between launches. */
export const snapshotFile = () => `${uriToPath(Paths.document.uri)}/name-index.bin`;

/**
 * Walks storage under `root`, rebuilding the name index and category totals. Concurrent calls
 * share the running walk.
 *
 * @param root - Volume root to walk, e.g. "/storage/emulated/0".
 * @returns A promise of the new (also persisted) scan.
 */
export function scanStorage(root: string): Promise<CachedScan> {
  inFlight ??= getPandoraCore()
    .indexStorage(root, snapshotFile())
    .then((result) => {
      const cached: CachedScan = { at: Date.now(), root, scan: result };
      writePersisted(keys.storageScan, cached);
      indexed = { root, entries: result.totalFiles + result.folders, builtAtMs: cached.at };
      return cached;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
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
  if (usable && Date.now() - info.builtAtMs < STALE_MS) return info;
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
 * @returns True when it is for `root`, recent, and has the preview fields newer builds expect.
 */
export function isScanFresh(cached: CachedScan | null, root: string): cached is CachedScan {
  // Scans cached before previews existed lack `latestPath`.
  const complete = cached?.scan.photos.latestPath !== undefined;
  return !!cached && complete && cached.root === root && Date.now() - cached.at < STALE_MS;
}
