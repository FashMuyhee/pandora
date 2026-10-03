import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type FolderUsage } from 'pandora-core';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BackHandler } from 'react-native';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { useStorageScan } from '@/features/storage/hooks/useStorageScan';
import { scanStorage } from '@/features/storage/utils/storageIndex';
import { basename, joinPath } from '@/lib/files';
import { formatCount, timeAgo } from '@/lib/format';
import { keys, usePersisted } from '@/lib/store';

import type { AnalyzerView } from '../constants';
import type { UsageBlock } from '../types';
import { legendRows, sameBlock, toBlocks } from '../utils/usage';
import { useSunburstRings } from './useSunburstRings';

/**
 * The storage analyzer (AnalyzerMap artboard): sizes of everything under a folder from the name
 * index, drilled into folder by folder, with one block selected.
 *
 * @returns `status` line, `crumbs` (root first) with `goTo(path)`, `level` (name and bytes),
 *   `blocks` and `legend` (null while loading), `rings` (sunburst outer ring), `selected` block with `select(block)` and
 *   `open(block)`, `view` / `setView`, `rescan()` and `scanning`.
 */
export function useAnalyzer() {
  const { mode } = useStorageAccess();
  const ready = useSearchIndex(mode === 'all');
  const { scan, scannedAt, scanning: walking } = useStorageScan();
  const root = primaryRoot();
  const [path, setPath] = useState(root);
  const [usage, setUsage] = useState<FolderUsage | null>(null);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [rescanning, setRescanning] = useState(false);
  const [view, setView] = usePersisted<AnalyzerView>(keys.analyzerView, 'treemap');

  const load = useCallback(() => {
    if (!ready) return;
    let alive = true;
    void getPandoraCore()
      .folderUsage(path)
      .then((u) => alive && setUsage(u));
    return () => {
      alive = false;
    };
  }, [ready, path]);
  useEffect(load, [load, scannedAt]);

  // Back climbs a level before leaving the analyzer.
  useFocusEffect(
    useCallback(() => {
      if (path === root) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        setPath(path.slice(0, path.lastIndexOf('/')));
        return true;
      });
      return () => sub.remove();
    }, [path, root]),
  );

  const blocks = useMemo(() => (usage ? toBlocks(usage, path, root) : null), [usage, path, root]);
  const legend = useMemo(() => (usage ? legendRows(usage, path, root) : null), [usage, path, root]);
  const rings = useSunburstRings(blocks, view === 'sunburst');
  // The selection can be on either ring.
  const selected =
    blocks?.find((b) => (b.path || b.name) === selectedKey) ??
    [...rings.values()].flat().find((b) => (b.path || b.name) === selectedKey) ??
    blocks?.[0] ??
    null;

  const goTo = useCallback((next: string) => {
    setUsage(null);
    setSelectedKey(null);
    setPath(next);
  }, []);
  const open = useCallback((block: UsageBlock) => block.canOpen && goTo(block.path), [goTo]);
  // A second tap on the selected folder opens it.
  const select = useCallback(
    (block: UsageBlock) => {
      if (sameBlock(selected, block) && block.canOpen) open(block);
      else setSelectedKey(block.path || block.name);
    },
    [selected, open],
  );

  const rescan = useCallback(() => {
    setRescanning(true);
    void scanStorage(root)
      .catch(() => undefined)
      .finally(() => setRescanning(false));
  }, [root]);

  const rel = path.slice(root.length).split('/').filter(Boolean);
  const crumbs = [{ name: 'Internal', path: root }, ...rel.map((name, i) => ({ name, path: joinPath(root, rel.slice(0, i + 1).join('/')) }))];
  const status = !ready ? 'Needs All files access' : scan && scannedAt ? `Scanned ${timeAgo(scannedAt)} · ${formatCount(scan.totalFiles)} files` : 'Scanning…';

  return {
    status,
    crumbs,
    goTo,
    level: { name: path === root ? 'Internal' : basename(path), bytes: usage?.bytes ?? 0 },
    blocks,
    legend,
    selected,
    select,
    open,
    rings,
    view,
    setView,
    rescan,
    scanning: rescanning || walking,
  };
}
