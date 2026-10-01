import type { FileEntry } from 'pandora-core';
import { useCallback } from 'react';

import { plural } from '@/lib/format';

import { selectionNoun } from '../utils/selection';

/** Inputs for `useRenameFlow`. */
export interface RenameFlowInput {
  /** Entries the rename sheets were opened for. */
  renaming: FileEntry[];
  /** Re-lists the folder. */
  reload: () => void;
  /** Leaves selection mode. */
  exitSelection: () => void;
  /** Shows a confirmation toast. */
  showToast: (message: string) => void;
}

/**
 * What happens after a rename: refresh the listing, leave selection, confirm with a toast.
 *
 * @param input - Folder callbacks.
 * @returns `onRenamed(newName)` for the Rename sheet and `onBatchRenamed(renamed, failed)` for
 *   the Batch rename sheet.
 */
export function useRenameFlow({ renaming, reload, exitSelection, showToast }: RenameFlowInput) {
  const onRenamed = useCallback(
    (name: string) => {
      reload();
      exitSelection();
      showToast(`Renamed to ${name}`);
    },
    [reload, exitSelection, showToast],
  );

  const onBatchRenamed = useCallback(
    (renamed: number, failed: number) => {
      reload();
      exitSelection();
      const done = `Renamed ${plural(renamed, selectionNoun(renaming))}`;
      showToast(failed ? `${done} · ${failed} couldn’t be renamed` : done);
    },
    [reload, exitSelection, showToast, renaming],
  );

  return { onRenamed, onBatchRenamed };
}
