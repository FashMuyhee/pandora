import type { FileEntry } from 'pandora-core';
import type { RefObject } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { setClipboard } from '@/features/transfer/hooks/useClipboard';
import { usePaste } from '@/features/transfer/hooks/usePaste';
import type { Clipboard } from '@/features/transfer/types';

/** Inputs for `useFolderTransfer`. */
export interface FolderTransferInput {
  /** Folder on screen (empty for picker folders, which can't receive pastes). */
  folder: string;
  folderName: string;
  entries: FileEntry[];
  /** What the destination picker would copy or move (from the selection). */
  draft: Clipboard | null;
  conflictSheet: RefObject<SheetHandle | null>;
  reload: () => void;
  exitSelection: () => void;
  showToast: (message: string) => void;
}

/**
 * Copy / Move for the folder screen: pasting the clipboard here ("Paste here"), and the
 * destination picker's two outcomes.
 *
 * @param input - Folder, selection draft and callbacks.
 * @returns `paste` (state and actions from `usePaste`) and `transfer` (`draft`, `confirm(folder,
 *   name)` to start the picked transfer, `browse()` to hand the items to the clipboard instead).
 */
export function useFolderTransfer({ folder, folderName, entries, draft, conflictSheet, reload, exitSelection, showToast }: FolderTransferInput) {
  const paste = usePaste({ current: { folder, name: folderName, entries }, conflictSheet, reload, showToast });
  const transfer = {
    draft,
    confirm: (dest: string, name: string) => {
      exitSelection();
      void paste.pasteInto(dest, name, draft);
    },
    browse: () => {
      setClipboard(draft);
      exitSelection();
    },
  };
  return { paste, transfer };
}
