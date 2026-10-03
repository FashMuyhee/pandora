import * as Haptics from 'expo-haptics';
import { useFocusEffect } from 'expo-router';
import type { FileEntry, TransferMode } from 'pandora-core';
import { useCallback, useEffect, useMemo, useState, type RefObject } from 'react';
import { BackHandler } from 'react-native';

import { useHideDock } from '@/components/dock/DockVisibility';
import type { CompressSource } from '@/features/archives/hooks/useCompressForm';
import { isBrowsableArchive } from '@/features/archives/utils/archiveTree';
import { usePins } from '@/features/pins/hooks/usePins';
import { prefetchFolderTree } from '@/features/transfer/services/folderTreeCache';
import { moveToVault } from '@/features/vault/services/moveToVault';
import { openWithOtherApp, shareManyWithOtherApps, shareWithOtherApp } from '@/features/viewer/services/openFile';
import type { SheetHandle } from '@/components/sheet/Sheet';
import type { Clipboard } from '@/features/transfer/types';
import { joinPath } from '@/lib/files';

import { SELECTION_BAR_ACTIONS } from '../constants';
import type { DetailsAction, DetailsTarget } from '../types';
import { entryActions } from '../utils/entryActions';
import { resolveAction, type ActiveActions, type FileActionHandlers } from '../utils/fileActions';
import { selectedEntries, selectionBytes } from '../utils/selection';
import { useFolderStack } from './useFolderStack';
import { useSelection } from '@/lib/useSelection';

/** Inputs for `useFolderSelection`. */
export interface FolderSelectionInput {
  /** All listed entries. */
  entries: FileEntry[];
  /** Entries after the quick filter (what "Select all" selects). */
  visible: FileEntry[];
  /** Names currently listed. */
  names: ReadonlySet<string>;
  /** Absolute path of a child, when the folder has paths. */
  childPath: (entry: FileEntry) => string | undefined;
  /** Picker folder name, used as the details location. */
  safName?: string;
  /** Opens the details sheet. */
  showDetails: (target: DetailsTarget, actions?: DetailsAction[]) => void;
  /** Ref of the `<ActionsSheet>`; "More" presents it. */
  actionsSheet: RefObject<SheetHandle | null>;
  /** Refs of the operation sheets (POSIX folders only). */
  renameSheet: RefObject<SheetHandle | null>;
  batchSheet: RefObject<SheetHandle | null>;
  deleteSheet: RefObject<SheetHandle | null>;
  /** Ref of the destination picker; Copy and Move present it. */
  destSheet: RefObject<SheetHandle | null>;
  /** Ref of the Tags sheet; Add tag presents it. */
  tagsSheet: RefObject<SheetHandle | null>;
  /** Whether the folder supports file operations (real paths, readable). */
  canModify: boolean;
  /** Absolute folder path (POSIX folders), the clipboard's source for Copy / Move. */
  folderPath?: string;
  /** Opens the Compress / Extract sheets (POSIX folders only). */
  archives?: { compress: (items: CompressSource[], folder: string) => void; extract: (path: string) => void };
}

/**
 * Multi-select for the folder screen (Selection artboard).
 *
 * - Long-press starts selecting (with a haptic tick); then taps and long-presses toggle.
 * - Hardware back, the × button, or leaving the screen exits selection.
 * - The dock hides while selecting; the selection bar takes its place.
 *
 * @param input - Folder entries and the details-sheet opener.
 * @returns `pathOf` (entry → path, POSIX folders only), selection state, `count`/`bytes`/`allSelected`, `toggleAll()`, `exit()`,
 *   `handleLongPress(entry)`, `barActions` for the selection bar, `sheetEntries` and
 *   `sheetHandlers` / `sheetActive` (toggles that are on) for the Actions sheet, `targets` (entries the operation sheets act on) and
 *   `transferDraft` (what the destination picker would copy or move).
 */
export function useFolderSelection({
  entries,
  visible,
  names,
  childPath,
  safName,
  showDetails,
  actionsSheet,
  renameSheet,
  batchSheet,
  deleteSheet,
  destSheet,
  tagsSheet,
  canModify,
  folderPath,
  archives,
}: FolderSelectionInput) {
  const { selecting, selected, start, toggle, selectAll, exit } = useSelection(names);
  const stack = useFolderStack();

  useHideDock(selecting);

  // Selecting usually leads to Copy or Move: warm the picker's folder listings now.
  useEffect(() => {
    if (selecting && folderPath) prefetchFolderTree(folderPath);
  }, [selecting, folderPath]);

  // Back exits selection instead of leaving the folder; leaving the screen also exits.
  useFocusEffect(
    useCallback(() => {
      if (!selecting) return;
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        exit();
        return true;
      });
      return () => sub.remove();
    }, [selecting, exit]),
  );
  useFocusEffect(useCallback(() => exit, [exit]));

  // What the operation sheets act on, captured when one opens so it survives exiting selection.
  const [targets, setTargets] = useState<FileEntry[]>([]);

  const chosen = useMemo(() => selectedEntries(entries, selected), [entries, selected]);
  const allSelected = visible.length > 0 && visible.every((e) => selected.has(e.name));

  const handleLongPress = useCallback(
    (entry: FileEntry) => {
      if (selecting) {
        Haptics.selectionAsync();
        toggle(entry.name);
      } else {
        // A firmer tick marks entering selection mode.
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        start(entry.name);
      }
    },
    [selecting, start, toggle],
  );

  const toggleAll = () => selectAll(allSelected ? [] : visible.map((e) => e.name));

  /** Snapshots the selection for an operation sheet and presents it. */
  const openSheet = (sheet: RefObject<SheetHandle | null>) => {
    setTargets(chosen);
    sheet.current?.present();
  };

  // Copy / Move open the destination picker for a snapshot of the selection.
  const [draftMode, setDraftMode] = useState<TransferMode>('copy');
  const openPicker = (mode: TransferMode) => {
    setDraftMode(mode);
    openSheet(destSheet);
  };
  const clipboardHandlers: FileActionHandlers =
    canModify && folderPath && chosen.length > 0 ? { copy: () => openPicker('copy'), move: () => openPicker('move') } : {};
  const transferDraft: Clipboard | null =
    folderPath && targets.length > 0
      ? { mode: draftMode, fromFolder: folderPath, items: targets.map((entry) => ({ entry, path: joinPath(folderPath, entry.name) })) }
      : null;

  const single = chosen.length === 1 ? chosen[0]! : null;
  const { isPinned, toggle: togglePin } = usePins();
  const singlePath = single && folderPath ? joinPath(folderPath, single.name) : null;
  const sheetActive: ActiveActions = new Set(singlePath && isPinned(singlePath) ? ['pin'] : []);
  const pinSingle = () => {
    if (!single || !singlePath) return;
    const pinned = togglePin({ path: singlePath, folder: single.kind === 'directory' });
    Haptics.impactAsync(pinned ? Haptics.ImpactFeedbackStyle.Medium : Haptics.ImpactFeedbackStyle.Light);
  };
  // Files only: folders can't go through the share sheet.
  const files = chosen.filter((e) => e.kind === 'file');
  const share =
    folderPath && files.length > 0 && files.length === chosen.length
      ? () => (files.length === 1 ? shareWithOtherApp(joinPath(folderPath, files[0]!.name)) : shareManyWithOtherApps(files.map((e) => joinPath(folderPath, e.name))))
      : undefined;
  const sheetHandlers: FileActionHandlers = {
    ...clipboardHandlers,
    pin: singlePath ? pinSingle : undefined,
    openWith: single?.kind === 'file' && singlePath ? () => openWithOtherApp(singlePath) : undefined,
    share,
    tag: folderPath && chosen.length > 0 ? () => openSheet(tagsSheet) : undefined,
    vault: canModify && folderPath && files.length > 0 && files.length === chosen.length ? () => moveToVault(files.map((e) => joinPath(folderPath, e.name))) : undefined,
    rename: canModify && chosen.length > 0 ? () => openSheet(chosen.length === 1 ? renameSheet : batchSheet) : undefined,
    delete: canModify && chosen.length > 0 ? () => openSheet(deleteSheet) : undefined,
    compress:
      archives && canModify && folderPath && chosen.length > 0
        ? () => archives.compress(chosen.map((entry) => ({ entry, path: joinPath(folderPath, entry.name) })), folderPath)
        : undefined,
    extract: archives && canModify && single?.kind === 'file' && singlePath && isBrowsableArchive(single.name) ? () => archives.extract(singlePath) : undefined,
    details: single
      ? () => {
          const path = childPath(single);
          showDetails({ entry: single, path, location: safName }, entryActions(single, path, stack));
        }
      : undefined,
  };
  const barHandlers: FileActionHandlers = {
    ...clipboardHandlers,
    more: chosen.length > 0 ? () => actionsSheet.current?.present() : undefined,
    share,
    delete: canModify && chosen.length > 0 ? () => openSheet(deleteSheet) : undefined,
  };

  const pathOf = useMemo(() => (folderPath ? (e: FileEntry) => joinPath(folderPath, e.name) : undefined), [folderPath]);

  return {
    pathOf,
    selecting,
    selected,
    count: chosen.length,
    bytes: selectionBytes(chosen),
    allSelected,
    toggle,
    toggleAll,
    exit,
    handleLongPress,
    barActions: SELECTION_BAR_ACTIONS.map((key) => resolveAction(key, barHandlers)),
    sheetEntries: chosen,
    sheetHandlers,
    sheetActive,
    targets,
    transferDraft,
  };
}
