import { useMemo, useRef, useState } from 'react';

import { useSnackbar } from '@/components/feedback/useSnackbar';
import { useToast } from '@/components/feedback/useToast';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { formatBytes, plural } from '@/lib/format';
import { useSelection } from '@/lib/useSelection';

import { deleteForever, emptyAll, moveToTrash, restore } from '../services/trashService';
import type { TrashItem } from '../types';
import { useTrash } from './useTrash';

/**
 * Everything the Trash screen does (Trash artboard): list, tap-to-select, Restore with Undo,
 * Delete forever with a confirm tap, Empty trash, and the auto-delete period.
 *
 * @returns Trash data, selection state, `restoreSelected()`, `deleteSelected()` (first call
 *   arms the confirm, second deletes), `emptyTrash()`, feedback state and the empty sheet ref.
 */
export function useTrashScreen() {
  const trash = useTrash();
  const items = useMemo(() => trash.items ?? [], [trash.items]);
  const ids = useMemo(() => new Set(items.map((i) => i.id)), [items]);
  const selection = useSelection(ids);
  const [confirming, setConfirming] = useState(false);
  const toast = useToast();
  const snackbar = useSnackbar();
  const emptySheet = useRef<SheetHandle>(null);
  const { refresh } = trash;

  const chosen = useMemo(() => items.filter((i) => selection.selected.has(i.id)), [items, selection.selected]);
  const chosenBytes = chosen.reduce((s, i) => s + i.size, 0);
  const allSelected = items.length > 0 && chosen.length === items.length;

  /** Tap a row: selection starts with the first tap (Trash rows have no other action). */
  const toggle = (item: TrashItem) => {
    setConfirming(false);
    if (selection.selecting) selection.toggle(item.id);
    else selection.start(item.id);
  };

  const toggleAll = () => {
    setConfirming(false);
    if (allSelected) selection.exit();
    else {
      if (!selection.selecting) selection.start(items[0]!.id);
      selection.selectAll(items.map((i) => i.id));
    }
  };

  const restoreSelected = async () => {
    const what = chosen;
    selection.exit();
    const { restored, failed } = await restore(what);
    await refresh();
    snackbar.show({
      message: `Restored ${plural(restored.length, 'item')}${failed ? ` · ${failed} failed` : ''}`,
      actionLabel: 'Undo',
      actionIcon: 'undo',
      seconds: 5,
      onAction: async () => {
        await moveToTrash(restored);
        await refresh();
      },
    });
  };

  const deleteSelected = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    const what = chosen;
    setConfirming(false);
    selection.exit();
    const failed = await deleteForever(what);
    await refresh();
    const bytes = what.reduce((s, i) => s + i.size, 0);
    toast.show(`Deleted ${plural(what.length - failed, 'item')} forever${bytes ? ` · ${formatBytes(bytes)} freed` : ''}`);
  };

  const emptyTrash = async () => {
    const removed = await emptyAll();
    await refresh();
    return removed;
  };

  return {
    items: trash.items,
    retentionDays: trash.retentionDays,
    cycleRetention: trash.cycleRetention,
    selecting: selection.selecting,
    selected: selection.selected,
    count: chosen.length,
    bytes: chosenBytes,
    allSelected,
    confirming,
    toggle,
    toggleAll,
    exitSelection: selection.exit,
    restoreSelected,
    deleteSelected,
    emptyTrash,
    feedback: { toast: toast.message, snackbar: snackbar.snackbar, actSnackbar: snackbar.act, showToast: toast.show },
    emptySheet,
  };
}
