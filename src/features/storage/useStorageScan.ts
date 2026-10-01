import { Paths } from 'expo-file-system';
import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type CategoryScan, type IndexInfo, type StorageVolumeInfo } from 'pandora-core';
import { useCallback, useState } from 'react';

import { getVolumes, useStorageAccess } from '@/features/access/useStorageAccess';
import { uriToPath } from '@/lib/format';
import { readPersisted, store } from '@/lib/store';

const KEY = 'storage.scan';
const STALE_MS = 10 * 60 * 1000;

interface Cached {
  at: number;
  root: string;
  scan: CategoryScan;
}

let inFlight: Promise<Cached> | null = null;
let loading: Promise<IndexInfo> | null = null;
/** What the core has in memory, as far as JS knows. */
let indexed: IndexInfo | null = null;

/** Where the core keeps the name index between launches. */
const snapshotFile = () => `${uriToPath(Paths.document.uri)}/name-index.bin`;

/**
 * One storage walk at a time across screens. It rebuilds the search index (saved to disk) and the
 * category totals, which are cached in MMKV between launches.
 */
function scan(root: string): Promise<Cached> {
  inFlight ??= getPandoraCore()
    .indexStorage(root, snapshotFile())
    .then((result) => {
      const cached = { at: Date.now(), root, scan: result };
      store.set(KEY, JSON.stringify(cached));
      indexed = { root, entries: result.totalFiles + result.folders, builtAtMs: cached.at };
      return cached;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

/** Loads the saved search index into memory once per launch. */
function loadSearchIndex(): Promise<IndexInfo> {
  loading ??= getPandoraCore()
    .loadIndex(snapshotFile())
    .then((info) => (indexed ??= info));
  return loading;
}

/**
 * Makes sure searches under `root` can use the index: loads the snapshot and rebuilds it in the
 * background when it is stale. Resolves once a usable index is in memory, which on the very first
 * run means waiting for the walk.
 */
export async function ensureSearchIndex(root: string): Promise<IndexInfo> {
  const info = indexed ?? (await loadSearchIndex());
  const usable = info.entries > 0 && info.root === root;
  if (usable && Date.now() - info.builtAtMs < STALE_MS) return info;
  // A failed walk leaves search on the slower disk walk.
  const rebuild = scan(root).catch(() => null);
  if (usable) return info;
  await rebuild;
  return indexed ?? info;
}

/** True while a storage walk (index rebuild) is running. */
export const isIndexing = () => inFlight !== null;

/**
 * Internal storage totals (StatFs) plus per-category sizes from the C++ scan. The cached scan
 * shows instantly; a fresh one runs on focus when it is older than ten minutes.
 */
export function useStorageScan() {
  const { allFiles } = useStorageAccess();
  const [volumes, setVolumes] = useState<StorageVolumeInfo[]>(getVolumes);
  const [cached, setCached] = useState<Cached | null>(() => readPersisted<Cached | null>(KEY, null));
  const [scanning, setScanning] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const vols = getVolumes();
      setVolumes(vols);
      const primary = vols.find((v) => v.isPrimary);
      if (!allFiles || !primary) return;
      // Warm the search index early so the first search doesn't wait on disk.
      void loadSearchIndex();
      const current = readPersisted<Cached | null>(KEY, null);
      // Pick up a scan that finished while this screen was away.
      if (current) setCached((prev) => (prev?.at === current.at ? prev : current));
      // Scans cached before previews existed lack `latestPath`; refresh those too.
      const complete = current?.scan.photos.latestPath !== undefined;
      if (current && complete && current.root === primary.path && Date.now() - current.at < STALE_MS) {
        setScanning(false);
        return;
      }
      setScanning(true);
      // Not cancelled on blur: the tab stays mounted and the result is worth keeping.
      scan(primary.path)
        .then(setCached)
        .finally(() => setScanning(false));
    }, [allFiles]),
  );

  const primary = volumes.find((v) => v.isPrimary);
  const removable = volumes.filter((v) => !v.isPrimary);
  return { primary, removable, scan: allFiles ? cached?.scan ?? null : null, scannedAt: cached?.at ?? null, scanning };
}

export interface Segment {
  key: string;
  label: string;
  bytes: number;
  color: string;
}

/** Storage bar segments in design order; "Other" absorbs archives and files the scan can't see. */
export function segmentsFor(
  scan: CategoryScan | null,
  used: number,
  colors: { photos: string; videos: string; apps: string; documents: string; audio: string; other: string },
): Segment[] {
  if (!scan) return [{ key: 'used', label: 'Used', bytes: used, color: colors.other }];
  const known = scan.photos.bytes + scan.videos.bytes + scan.apps.bytes + scan.documents.bytes + scan.audio.bytes;
  return [
    { key: 'photos', label: 'Photos', bytes: scan.photos.bytes, color: colors.photos },
    { key: 'videos', label: 'Videos', bytes: scan.videos.bytes, color: colors.videos },
    { key: 'apps', label: 'APKs', bytes: scan.apps.bytes, color: colors.apps },
    { key: 'documents', label: 'Documents', bytes: scan.documents.bytes, color: colors.documents },
    { key: 'audio', label: 'Audio', bytes: scan.audio.bytes, color: colors.audio },
    // System, app data and anything outside shared storage count as Other.
    { key: 'other', label: 'Other', bytes: Math.max(used - known, 0), color: colors.other },
  ].filter((s) => s.bytes > 0);
}

export function timeAgo(at: number, now = Date.now()): string {
  const mins = Math.round((now - at) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.round(hours / 24)} d ago`;
}
