import { useFocusEffect } from 'expo-router';
import type { StorageVolumeInfo } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { getVolumes, subscribeVolumes } from '@/features/access/utils/volumes';

import { rescanIfStale } from '../services/rescan';
import type { CachedScan } from '../types';
import { isIndexing, loadSearchIndex, readCachedScan, subscribeScans } from '../utils/storageIndex';

/**
 * Volume totals (StatFs) plus per-category sizes from the native scan. The cached scan shows
 * instantly; a fresh one starts on focus when the cache is stale or files changed since, and any
 * walk that finishes (e.g. one started on resume) updates the totals in place.
 *
 * @returns
 * - `primary`: internal storage volume (undefined if unavailable).
 * - `used`: bytes used on it.
 * - `removable`: other volumes (SD cards, USB).
 * - `scan`: category totals, or null without All files access / before the first scan.
 * - `scannedAt`: when `scan` was taken (ms) or null.
 * - `scanning`: true while a walk runs.
 */
export function useStorageScan() {
  const { allFiles } = useStorageAccess();
  const [volumes, setVolumes] = useState<StorageVolumeInfo[]>(getVolumes);
  const [cached, setCached] = useState<CachedScan | null>(readCachedScan);
  const [scanning, setScanning] = useState(isIndexing);

  // Drives plugged in (or pulled out) while the app is open show up right away.
  useEffect(() => subscribeVolumes(() => setVolumes(getVolumes())), []);

  useEffect(
    () =>
      subscribeScans((scan) => {
        setCached(scan);
        setScanning(false);
      }),
    [],
  );

  useFocusEffect(
    useCallback(() => {
      const vols = getVolumes();
      setVolumes(vols);
      const primary = vols.find((v) => v.isPrimary);
      if (!allFiles || !primary) return;
      // Warm the search index early so the first search doesn't wait on disk.
      void loadSearchIndex();
      const current = readCachedScan();
      // Pick up a scan that finished while this screen was away.
      if (current) setCached((prev) => (prev?.at === current.at ? prev : current));
      // Not cancelled on blur: the tab stays mounted and the result is worth keeping.
      const walk = rescanIfStale(primary.path);
      setScanning(!!walk || isIndexing());
      walk?.catch(() => undefined).finally(() => setScanning(isIndexing()));
    }, [allFiles]),
  );

  const primary = volumes.find((v) => v.isPrimary);
  const used = primary ? Math.max(primary.totalBytes - primary.freeBytes, 0) : 0;
  return {
    primary,
    used,
    removable: volumes.filter((v) => !v.isPrimary),
    scan: allFiles ? (cached?.scan ?? null) : null,
    scannedAt: cached?.at ?? null,
    scanning,
  };
}
