import type { FileEntry } from 'pandora-core';
import { useCallback, useMemo, useRef } from 'react';

import { useSnackbar } from '@/components/feedback/useSnackbar';
import { useToast } from '@/components/feedback/useToast';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { useArchiveSheets } from '@/features/archives/hooks/useArchiveSheets';
import { useDeleteFlow } from '@/features/browse/hooks/useDeleteFlow';
import { useDetailsSheet } from '@/features/browse/hooks/useDetailsSheet';
import { useRenameFlow } from '@/features/browse/hooks/useRenameFlow';
import { setClipboard } from '@/features/transfer/hooks/useClipboard';
import { usePaste } from '@/features/transfer/hooks/usePaste';
import { openFile } from '@/features/viewer/services/openFile';
import { dirname } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

import type { CategoryItem } from '../types';
import { useCategoryActions } from './useCategoryActions';
import { useCategorySelection } from './useCategorySelection';

/** No folder on screen to paste into: the category list only sends files elsewhere. */
const NO_PASTE_TARGET = { folder: '', name: '', entries: [] as FileEntry[] };

/**
 * Long-press selection and file operations for a category screen, built from the folder
 * browser's pieces: selection bar, Actions sheet, delete (with Undo), copy / move to a picked
 * folder, rename, details, toasts and the snackbar.
 *
 * @param items - Items on screen, after filters and sorting.
 * @param reload - Re-queries the category after an operation.
 * @returns Render state (`selection`, `actions`, `paste`, `transfer`, `details`, `flows`,
 *   `feedback`, `press` handlers) plus the sheet refs as top-level fields (`actionsSheet`,
 *   `deleteSheet`, `destSheet`, `renameSheet`, `batchSheet`, `infoSheet`, `conflictSheet`,
 *   `compressSheet`, `extractSheet`, `pickSheet`).
 */
export function useCategoryOperations(items: CategoryItem[], reload: () => void) {
  const actionsSheet = useRef<SheetHandle>(null);
  const deleteSheet = useRef<SheetHandle>(null);
  const destSheet = useRef<SheetHandle>(null);
  const renameSheet = useRef<SheetHandle>(null);
  const batchSheet = useRef<SheetHandle>(null);
  const infoSheet = useRef<SheetHandle>(null);
  const conflictSheet = useRef<SheetHandle>(null);
  const tagsSheet = useRef<SheetHandle>(null);

  const toast = useToast();
  const snackbar = useSnackbar();
  const details = useDetailsSheet(infoSheet);
  const selection = useCategorySelection(items);
  const archives = useArchiveSheets({
    showToast: toast.show,
    onChanged: () => {
      reload();
      selection.exit();
    },
  });
  const actions = useCategoryActions({
    chosen: selection.chosen,
    sheets: { actionsSheet, deleteSheet, destSheet, renameSheet, tagsSheet },
    showDetails: details.show,
    archives,
  });

  const { exit, selecting, toggle, longPress } = selection;
  const flows = {
    ...useRenameFlow({ targets: actions.targetEntries, reload, exitSelection: exit, showToast: toast.show }),
    ...useDeleteFlow({ reload, exitSelection: exit, showToast: toast.show, showSnackbar: snackbar.show }),
  };
  const paste = usePaste({ current: NO_PASTE_TARGET, conflictSheet, reload, showToast: toast.show });
  const transfer = {
    draft: actions.draft,
    confirm: (dest: string, name: string) => {
      exit();
      void paste.pasteInto(dest, name, actions.draft);
    },
    browse: () => {
      setClipboard(actions.draft);
      exit();
    },
  };

  // Rows and tiles report their entry; this maps it back to the file.
  const byEntry = useMemo(() => new Map(items.map((i) => [i.hit.entry, i.path])), [items]);
  const onOpen = useCallback(
    (entry: FileEntry) => {
      const path = byEntry.get(entry);
      if (!path) return;
      if (selecting) toggle(path);
      else if (!openFile(path)) openFolder(dirname(path));
    },
    [byEntry, selecting, toggle],
  );
  const onLongPress = useCallback(
    (entry: FileEntry) => {
      const path = byEntry.get(entry);
      if (path) longPress(path);
    },
    [byEntry, longPress],
  );

  return {
    selection,
    actions,
    paste,
    transfer,
    details: details.details,
    flows,
    feedback: { toast: toast.message, snackbar: snackbar.snackbar, actSnackbar: snackbar.act },
    press: { onOpen, onLongPress },
    archives: archives.state,
    compressSheet: archives.compressSheet,
    extractSheet: archives.extractSheet,
    pickSheet: archives.pickSheet,
    tagsSheet,
    actionsSheet,
    deleteSheet,
    destSheet,
    renameSheet,
    batchSheet,
    infoSheet,
    conflictSheet,
  };
}
