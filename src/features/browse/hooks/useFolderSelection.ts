import { useFocusEffect } from 'expo-router';
import type { FileEntry } from 'pandora-core';
import { useCallback, useMemo, type RefObject } from 'react';
import { BackHandler } from 'react-native';

import { useHideDock } from '@/components/dock/DockVisibility';
import type { SheetHandle } from '@/components/sheet/Sheet';

import { SELECTION_BAR_ACTIONS } from '../constants';
import type { DetailsAction, DetailsTarget } from '../types';
import { entryActions } from '../utils/entryActions';
import { resolveAction, type FileActionHandlers } from '../utils/fileActions';
import { selectedEntries, selectionBytes } from '../utils/selection';
import { useSelection } from './useSelection';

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
}

/**
 * Multi-select for the folder screen (Selection artboard).
 *
 * - Long-press starts selecting; then taps and long-presses toggle.
 * - Hardware back, the × button, or leaving the screen exits selection.
 * - The dock hides while selecting; the selection bar takes its place.
 *
 * @param input - Folder entries and the details-sheet opener.
 * @returns Selection state, `count`/`bytes`/`allSelected`, `toggleAll()`, `exit()`,
 *   `handleLongPress(entry)`, `barActions` for the selection bar, `sheetEntries` and
 *   `sheetHandlers` for the Actions sheet.
 */
export function useFolderSelection({ entries, visible, names, childPath, safName, showDetails, actionsSheet }: FolderSelectionInput) {
  const { selecting, selected, start, toggle, selectAll, exit } = useSelection(names);

  useHideDock(selecting);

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

  const chosen = useMemo(() => selectedEntries(entries, selected), [entries, selected]);
  const allSelected = visible.length > 0 && visible.every((e) => selected.has(e.name));

  const handleLongPress = useCallback(
    (entry: FileEntry) => {
      if (selecting) toggle(entry.name);
      else start(entry.name);
    },
    [selecting, start, toggle],
  );

  const toggleAll = () => selectAll(allSelected ? [] : visible.map((e) => e.name));

  const single = chosen.length === 1 ? chosen[0]! : null;
  const sheetHandlers: FileActionHandlers = {
    details: single
      ? () => {
          const path = childPath(single);
          showDetails({ entry: single, path, location: safName }, entryActions(single, path));
        }
      : undefined,
  };
  const barHandlers: FileActionHandlers = {
    more: chosen.length > 0 ? () => actionsSheet.current?.present() : undefined,
  };

  return {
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
  };
}
