import { getPandoraCore, type FolderUsage } from 'pandora-core';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { useStorageScan } from '@/features/storage/hooks/useStorageScan';
import { scanStorage } from '@/features/storage/utils/storageIndex';
import { dirname } from '@/lib/files';
import { formatCount, timeAgo } from '@/lib/format';
import { openFolder } from '@/lib/navigation';
import { keys, usePersisted } from '@/lib/store';

import type { AnalyzerView } from '../constants';
import type { UsageBlock } from '../types';
import { breakdownRows } from '../utils/breakdown';
import { toBlocks } from '../utils/usage';
import { useBiggest } from './useBiggest';
import { useSunburstRings } from './useSunburstRings';

/**
 * The storage analyzer: what's using space by type (like Home), the folders where space sits,
 * the biggest files, and a one-level map of internal storage. Nothing drills down: folders and
 * files open in Files.
 *
 * @returns Status line, storage figures (`used`, `free`, `total`, `scan`), `breakdown`,
 *   `folders`, `files`, the map's `blocks` / `rings` / `selected` / `select` / `open`,
 *   `view` / `setView`, `rescan()` and `scanning`.
 */
export function useAnalyzer() {
  const { mode } = useStorageAccess();
  const ready = useSearchIndex(mode === 'all');
  const { primary, used, scan, scannedAt, scanning: walking } = useStorageScan();
  const root = primaryRoot();
  const [usage, setUsage] = useState<FolderUsage | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [rescanning, setRescanning] = useState(false);
  const [view, setView] = usePersisted<AnalyzerView>(keys.analyzerView, 'treemap');
  const { folders, files } = useBiggest(root, ready, scannedAt);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    void getPandoraCore()
      .folderUsage(root)
      .then((u) => alive && setUsage(u));
    return () => {
      alive = false;
    };
  }, [ready, root, scannedAt]);

  const blocks = useMemo(() => (usage ? toBlocks(usage, root, root) : null), [usage, root]);
  const rings = useSunburstRings(blocks, view === 'sunburst');
  // The selection can be on either ring.
  const selected =
    blocks?.find((b) => (b.path || b.name) === selectedKey) ??
    [...rings.values()].flat().find((b) => (b.path || b.name) === selectedKey) ??
    blocks?.[0] ??
    null;

  const select = useCallback((block: UsageBlock) => setSelectedKey(block.path || block.name), []);
  // Opening goes to Files, where the folder can be browsed normally.
  const open = useCallback((block: UsageBlock) => block.path && openFolder(block.isDirectory ? block.path : dirname(block.path)), []);

  const rescan = useCallback(() => {
    setRescanning(true);
    // Asked for by hand: read everything, not just the folders that changed.
    void scanStorage(root, 'full')
      .catch(() => undefined)
      .finally(() => setRescanning(false));
  }, [root]);

  const status = mode !== 'all' ? 'Needs All files access' : ready && scan && scannedAt ? `Scanned ${timeAgo(scannedAt)} · ${formatCount(scan.totalFiles)} files` : 'Scanning…';

  return {
    status,
    used,
    free: primary?.freeBytes ?? 0,
    total: primary?.totalBytes ?? 0,
    scan,
    breakdown: scan ? breakdownRows(scan, used) : null,
    folders,
    files,
    mapBytes: usage?.bytes ?? 0,
    blocks,
    rings,
    selected,
    select,
    open,
    view,
    setView,
    rescan,
    scanning: rescanning || walking,
  };
}
