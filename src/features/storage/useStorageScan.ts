import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type CategoryScan, type StorageVolumeInfo } from 'pandora-core';
import { useCallback, useState } from 'react';

import { getVolumes, useStorageAccess } from '@/features/access/useStorageAccess';
import { readPersisted, store } from '@/lib/store';

const KEY = 'storage.scan';
const STALE_MS = 10 * 60 * 1000;

interface Cached {
  at: number;
  root: string;
  scan: CategoryScan;
}

let inFlight: Promise<Cached> | null = null;

/** One category scan at a time across screens; results cached in MMKV between launches. */
function scan(root: string): Promise<Cached> {
  inFlight ??= getPandoraCore()
    .scanCategories(root)
    .then((result) => {
      const cached = { at: Date.now(), root, scan: result };
      store.set(KEY, JSON.stringify(cached));
      return cached;
    })
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}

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
      const current = readPersisted<Cached | null>(KEY, null);
      if (current && current.root === primary.path && Date.now() - current.at < STALE_MS) return;
      let alive = true;
      setScanning(true);
      scan(primary.path).then((c) => {
        if (!alive) return;
        setCached(c);
        setScanning(false);
      });
      return () => {
        alive = false;
      };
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
