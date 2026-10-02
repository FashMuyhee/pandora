import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';

import { useSnackbar } from '@/components/feedback/useSnackbar';
import { useToast } from '@/components/feedback/useToast';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useDeleteFlow } from '@/features/browse/hooks/useDeleteFlow';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { moveToTrash } from '@/features/trash/services/trashService';

import { DUPLICATE_KINDS } from '../constants';
import { cancelScan, scanSnapshot, startScan, subscribeScan } from '../services/duplicateScan';
import type { DuplicateKind, KeepChoice } from '../types';
import { plannedDrops, toReviewGroups } from '../utils/duplicates';

const noop = () => {};

/**
 * Everything the Duplicates screen needs: the scan (which outlives the screen), type chips,
 * which copy to keep in each group, and moving the rest to the Trash (with Undo).
 *
 * @returns
 * - `snapshot`: scan state; `ready`: the name index can be scanned; `scan()`, `cancel()`.
 * - `groups`: review groups after the type chip; `kinds`: chips with group counts;
 *   `kind` / `setKind`.
 * - `keepOf(group)`, `keepCopy(sha, path)`, `toggleKeepAll(group)`.
 * - `drops`: paths and bytes the bar would free; `trash()`, `busy`.
 * - `feedback`: toast and snackbar for the overlays.
 */
export function useDuplicatesScreen() {
  const snapshot = useSyncExternalStore(subscribeScan, scanSnapshot);
  const { mode } = useStorageAccess();
  const ready = useSearchIndex(mode === 'all');
  const [chosenKind, setKind] = useState<DuplicateKind | null>(null);
  const [keep, setKeep] = useState<Record<string, KeepChoice>>({});
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const snackbar = useSnackbar();
  const { onDeleted } = useDeleteFlow({ reload: noop, exitSelection: noop, showToast: toast.show, showSnackbar: snackbar.show });

  const scan = snapshot.scan;
  const all = useMemo(() => (scan?.state === 'done' ? toReviewGroups(scan.groups, primaryRoot()) : []), [scan]);
  const kinds = useMemo(
    () => DUPLICATE_KINDS.map((k) => ({ kind: k, count: all.filter((g) => g.kind === k).length })).filter((k) => k.count > 0),
    [all],
  );
  // A chip whose groups are all gone falls back to All.
  const kind = chosenKind && kinds.some((k) => k.kind === chosenKind) ? chosenKind : null;
  const groups = useMemo(() => (kind ? all.filter((g) => g.kind === kind) : all), [all, kind]);
  const drops = useMemo(() => plannedDrops(groups, keep), [groups, keep]);

  const keepOf = useCallback((sha: string, best: string): KeepChoice => keep[sha] ?? best, [keep]);
  const keepCopy = useCallback((sha: string, path: string) => setKeep((k) => ({ ...k, [sha]: path })), []);
  const toggleKeepAll = useCallback(
    (sha: string, best: string) => setKeep((k) => ({ ...k, [sha]: k[sha] === 'all' ? best : 'all' })),
    [],
  );

  const trash = useCallback(async () => {
    if (busy || drops.paths.length === 0) return;
    setBusy(true);
    const { moved, failed } = await moveToTrash(drops.paths);
    setBusy(false);
    onDeleted({ mode: 'trash', moved, failed: failed.length });
  }, [busy, drops.paths, onDeleted]);

  return {
    snapshot,
    ready,
    scan: () => startScan(primaryRoot()),
    cancel: cancelScan,
    groups,
    total: { groups: all.length, copies: all.reduce((n, g) => n + g.copies.length, 0) },
    kinds,
    kind,
    setKind,
    keepOf,
    keepCopy,
    toggleKeepAll,
    drops,
    trash,
    busy,
    feedback: { toast: toast.message, snackbar: snackbar.snackbar, actSnackbar: snackbar.act },
  };
}
