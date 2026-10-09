import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';

import { useSnackbar } from '@/components/feedback/useSnackbar';
import { useToast } from '@/components/feedback/useToast';
import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useDeleteFlow } from '@/features/browse/hooks/useDeleteFlow';
import { scanSnapshot, startScan, subscribeScan } from '@/features/duplicates/services/duplicateScan';
import { groupsWithoutKeeper } from '@/features/duplicates/services/keptCopies';
import { plannedDrops, toReviewGroups } from '@/features/duplicates/utils/duplicates';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { moveToTrash } from '@/features/trash/services/trashService';
import { joinPath } from '@/lib/files';

import { CLEAN_ORDER, OFF_BY_DEFAULT, type CleanKey } from '../constants';
import { fetchCleanGroup } from '../services/cleanQueries';
import type { CleanGroups, CleanPart } from '../types';
import { barSegments, cleanPlan, partOf } from '../utils/cleanPlan';

const LOADING: CleanGroups = { large: null, oldDownloads: null, installedApks: null, screenshots: null, thumbnails: null };
const noop = () => {};

/**
 * The Clean tab (Clean artboard): each group's files from the name index, the duplicate scan's
 * extra copies, which groups are included, and moving them all to the Trash (with Undo).
 *
 * @returns
 * - `groups`: files per group (null while loading); `duplicates`: scan snapshot and review groups.
 * - `included` / `toggle(key)`; `parts`: what each group would clean.
 * - `plan`: unique paths and bytes; `bar`: segments for the bar under the figure.
 * - `clean()`, `busy`, `freed` (bytes moved by the last clean, until something changes).
 * - `scanDuplicates()`, `ready` (the index can be scanned) and `feedback` for the overlays.
 */
export function useCleanScreen() {
  const { mode } = useStorageAccess();
  const ready = useSearchIndex(mode === 'all');
  const snapshot = useSyncExternalStore(subscribeScan, scanSnapshot);
  const [groups, setGroups] = useState<CleanGroups>(LOADING);
  const [off, setOff] = useState<ReadonlySet<CleanKey>>(OFF_BY_DEFAULT);
  const [busy, setBusy] = useState(false);
  const [freed, setFreed] = useState<number | null>(null);
  const toast = useToast();
  const snackbar = useSnackbar();
  const { onDeleted } = useDeleteFlow({ reload: noop, exitSelection: noop, showToast: toast.show, showSnackbar: snackbar.show });

  const reload = useCallback(() => {
    if (!ready) return;
    const root = primaryRoot();
    for (const key of CLEAN_ORDER) {
      void fetchCleanGroup(key, root).then((listing) => setGroups((g) => ({ ...g, [key]: listing })));
    }
  }, [ready]);

  useFocusEffect(reload);
  useEffect(() => subscribeFileChanges(reload), [reload]);

  const scan = snapshot.scan;
  const review = useMemo(() => (scan?.state === 'done' ? toReviewGroups(scan.groups, primaryRoot()) : []), [scan]);
  const parts: CleanPart[] = useMemo(() => {
    const drops = plannedDrops(review, {});
    return [{ key: 'duplicates', ...drops }, ...CLEAN_ORDER.map((k) => partOf(k, groups[k]))];
  }, [review, groups]);
  const sizeOf = useMemo(() => {
    const m = new Map<string, number>();
    for (const g of review) for (const c of g.copies) m.set(c.path, g.size);
    for (const k of CLEAN_ORDER) for (const h of groups[k]?.hits ?? []) m.set(joinPath(h.parentPath, h.entry.name), h.entry.size);
    return m;
  }, [review, groups]);

  const included = useMemo(() => new Set(parts.map((p) => p.key).filter((k) => !off.has(k))), [parts, off]);
  const plan = useMemo(() => cleanPlan(parts, included, sizeOf, review), [parts, included, sizeOf, review]);

  const toggle = useCallback((key: CleanKey) => {
    setFreed(null);
    setOff((s) => {
      const next = new Set(s);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const clean = useCallback(async () => {
    if (freed !== null) return setFreed(null);
    if (busy || plan.paths.length === 0) return;
    setBusy(true);
    // A duplicate group whose kept copy changed since the scan is left out entirely, so cleaning
    // can't take its last copy.
    const changed = included.has('duplicates') ? await groupsWithoutKeeper(review, {}) : new Set<string>();
    const skip = new Set(review.filter((g) => changed.has(g.sha256)).flatMap((g) => g.copies.map((c) => c.path)));
    const { moved, failed } = await moveToTrash(plan.paths.filter((p) => !skip.has(p)));
    setBusy(false);
    const bytes = moved.reduce((n, m) => n + (sizeOf.get(m.originalPath) ?? 0), 0);
    setFreed(bytes);
    onDeleted({ mode: 'trash', moved, failed: failed.length, bytes });
    if (changed.size > 0) startScan(primaryRoot());
  }, [freed, busy, plan.paths, included, review, sizeOf, onDeleted]);

  return {
    ready,
    groups,
    duplicates: { scan, review, part: parts[0]! },
    scanDuplicates: () => startScan(primaryRoot()),
    included,
    toggle,
    parts,
    plan,
    bar: barSegments(parts, included),
    clean,
    busy,
    freed,
    feedback: { toast: toast.message, snackbar: snackbar.snackbar, actSnackbar: snackbar.act },
  };
}
