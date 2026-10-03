import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import type { ArchiveTask, VaultItem } from 'pandora-core';
import { useCallback, useEffect, useRef, useState } from 'react';

import { useToast } from '@/components/feedback/useToast';
import { holdLocks } from '@/features/security/services/lockHold';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { openWithOtherApp } from '@/features/viewer/services/openFile';
import { viewerKindOf } from '@/features/viewer/utils/viewerKind';
import { joinPath } from '@/lib/files';
import { plural } from '@/lib/format';
import { openViewer } from '@/lib/navigation';

import type { VaultFilter } from '../constants';
import { decryptedCopy, exportFromVault, importIntoVault, pickFilesForVault, shareFromVault, shredFromVault } from '../services/vaultFiles';
import { lockVault, stopIdle, takePendingImport, touchVault } from '../services/vaultSession';
import { filterCounts, matchesFilter, totalBytes } from '../utils/vaultItems';
import { useSecureScreen } from './useSecureScreen';
import { useVaultItems } from './useVaultItems';

/** How long Delete waits for its confirming tap, in ms. */
const CONFIRM_MS = 3000;

/** A running import or export, for the progress line. */
export interface VaultProgress {
  label: string;
  /** 0–1. */
  fraction: number;
}

/**
 * The vault browser (VaultBrowser artboard): contents by filter, selection, import (picker or
 * "Move to Vault"), move out, share, shred and lock.
 *
 * @returns Items, filter, selection, progress, toast and actions.
 */
export function useVaultBrowser() {
  useSecureScreen();
  const { items, reload } = useVaultItems();
  const [filter, setFilter] = useState<VaultFilter>('all');
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());
  const [progress, setProgress] = useState<VaultProgress | null>(null);
  const [confirming, setConfirming] = useState(false);
  const confirmTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toast = useToast();

  const all = items ?? [];
  const shown = all.filter((i) => matchesFilter(i, filter));
  const chosen = all.filter((i) => selected.has(i.id));
  const busy = progress !== null;

  const track = (label: string) => (t: ArchiveTask) =>
    setProgress({ label, fraction: t.bytesTotal > 0 ? t.bytesDone / t.bytesTotal : t.entriesTotal > 0 ? t.entriesDone / t.entriesTotal : 0 });

  const runImport = async (paths: string[]) => {
    if (paths.length === 0) return;
    setProgress({ label: `Encrypting ${plural(paths.length, 'file')}`, fraction: 0 });
    const t = await importIntoVault(paths, track(`Encrypting ${plural(paths.length, 'file')}`)).done;
    setProgress(null);
    await reload();
    toast.show(t.state === 'done' ? `Moved ${plural(t.entriesDone, 'file')} into the vault` : `Stopped after ${plural(t.entriesDone, 'file')}`);
  };

  // The idle lock runs only while the browser shows: under the viewer it would delete the copy
  // being watched.
  useFocusEffect(
    useCallback(() => {
      touchVault();
      return stopIdle;
    }, []),
  );

  // Files sent with "Move to Vault" wait here until the vault is open.
  useEffect(() => {
    const pending = takePendingImport();
    // Started after this commit, not during it.
    if (pending.length > 0) void Promise.resolve(pending).then(runImport);
    // Once, when the browser opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const clearSelection = () => {
    setSelected(new Set());
    setConfirming(false);
  };

  const toggle = (item: VaultItem) => {
    Haptics.selectionAsync();
    setConfirming(false);
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      return next;
    });
  };

  const open = async (item: VaultItem) => {
    if (selected.size > 0) return toggle(item);
    const path = await decryptedCopy(item);
    if (!path) return toast.show("Couldn't decrypt this file");
    if (viewerKindOf(item.name)) openViewer(path);
    else {
      holdLocks();
      if (!openWithOtherApp(path)) toast.show('No app on this phone opens this file');
    }
  };

  const moveOut = async () => {
    const moving = chosen;
    clearSelection();
    const t = await exportFromVault(
      moving.map((i) => i.id),
      '',
      track(`Decrypting ${plural(moving.length, 'file')}`),
    ).done;
    setProgress(null);
    await reload();
    notifyFileChanges({ added: moving.map((i) => joinPath(i.fromFolder, i.name)) });
    toast.show(t.state === 'done' ? `${plural(t.entriesDone, 'file')} moved back to ${t.entriesDone === 1 ? 'its folder' : 'their folders'}` : "Couldn't move every file out");
  };

  const share = async () => {
    if (!(await shareFromVault(chosen))) toast.show("Couldn't share these files");
  };

  const remove = async () => {
    if (!confirming) {
      setConfirming(true);
      if (confirmTimer.current) clearTimeout(confirmTimer.current);
      confirmTimer.current = setTimeout(() => setConfirming(false), CONFIRM_MS);
      return;
    }
    const ids = chosen.map((i) => i.id);
    clearSelection();
    const n = await shredFromVault(ids);
    await reload();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    toast.show(`${plural(n, 'file')} shredded`);
  };

  return {
    items,
    shown,
    counts: filterCounts(all),
    bytes: totalBytes(all),
    filter,
    setFilter,
    selected,
    selectedBytes: totalBytes(chosen),
    toggle,
    open,
    clearSelection,
    progress,
    busy,
    confirming,
    toast: toast.message,
    importFiles: async () => runImport(await pickFilesForVault()),
    moveOut,
    share,
    remove,
    lock: lockVault,
    /** Any touch restarts the idle countdown. */
    touch: touchVault,
  };
}
