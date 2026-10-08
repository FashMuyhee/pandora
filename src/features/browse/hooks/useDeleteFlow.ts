import type { SnackbarSpec } from '@/components/feedback/useSnackbar';
import { UNDO_SECONDS } from '@/features/trash/constants';
import { moveToTrash, restore } from '@/features/trash/services/trashService';
import type { TrashedRef } from '@/features/trash/types';
import { formatBytes, plural } from '@/lib/format';
import { openTrash } from '@/lib/navigation';

import type { DeleteOutcome } from './useDeleteForm';

/** Inputs for `useDeleteFlow`. */
export interface DeleteFlowInput {
  reload: () => void;
  exitSelection: () => void;
  showToast: (message: string) => void;
  showSnackbar: (spec: SnackbarSpec) => void;
}

/**
 * What happens after a delete (UndoSnackbar artboard):
 * - Moved to Trash → "3 items moved to Trash" (plus "· 1.2 GB freed" when the size is known) with a 6 s Undo countdown. Undo restores them
 *   and offers Redo; when the countdown runs out, a short "Open Trash" snackbar follows.
 * - Deleted for good → a toast with the space freed.
 *
 * @param input - Folder callbacks.
 * @returns `onDeleted(outcome)` for the Delete sheet.
 */
export function useDeleteFlow({ reload, exitSelection, showToast, showSnackbar }: DeleteFlowInput) {
  const failedNote = (failed: number) => (failed ? ` · ${failed} couldn’t be moved` : '');

  const announceTrashed = (moved: TrashedRef[], failed: number, bytes = 0) => {
    if (moved.length === 0) {
      showToast(`Nothing was moved to Trash${failedNote(failed)}`);
      return;
    }
    const what = plural(moved.length, 'item');
    showSnackbar({
      message: `${what} moved to Trash${bytes > 0 ? ` · ${formatBytes(bytes)} freed` : ''}${failedNote(failed)}`,
      actionLabel: 'Undo',
      actionIcon: 'undo',
      countdown: true,
      seconds: UNDO_SECONDS,
      onAction: () => undo(moved),
      onExpire: () => showSnackbar({ message: `${what} in Trash`, actionLabel: 'Open Trash', actionIcon: 'trash', onAction: openTrash, seconds: 4 }),
    });
  };

  const undo = async (moved: TrashedRef[]) => {
    const { restored } = await restore(moved);
    reload();
    showSnackbar({
      message: `Restored ${plural(restored.length, 'item')}`,
      actionLabel: 'Redo',
      actionIcon: 'refresh',
      seconds: 4,
      onAction: async () => {
        const again = await moveToTrash(restored);
        reload();
        announceTrashed(again.moved, again.failed.length);
      },
    });
  };

  const onDeleted = (outcome: DeleteOutcome) => {
    reload();
    exitSelection();
    if (outcome.mode === 'trash') {
      announceTrashed(outcome.moved, outcome.failed, outcome.bytes);
    } else {
      const freed = outcome.bytes > 0 ? ` · ${formatBytes(outcome.bytes)} freed` : '';
      showToast(`${plural(outcome.deleted, 'item')} deleted${freed}${outcome.failed ? ` · ${outcome.failed} failed` : ''}`);
    }
  };

  return { onDeleted };
}
