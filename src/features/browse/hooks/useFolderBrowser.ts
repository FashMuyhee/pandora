import type { FileEntry } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { useSnackbar } from '@/components/feedback/useSnackbar';
import { useToast } from '@/components/feedback/useToast';
import type { SheetHandle } from '@/components/sheet/Sheet';
import { isRestrictedPath, joinPath } from '@/lib/files';
import { openFolder } from '@/lib/navigation';
import { useArchiveSheets } from '@/features/archives/hooks/useArchiveSheets';
import { openFile } from '@/features/viewer/services/openFile';

import type { EntryFilter, Location } from '../types';
import { buildBreadcrumbs, locationKey, locationName } from '../utils/breadcrumbs';
import { folderActions, folderDetailsTarget } from '../utils/entryActions';
import { groupRows } from '../utils/groupRows';
import { filterCounts, filterEntries, folderStats, folderSummary } from '../utils/listing';
import { useCreateItem } from './useCreateItem';
import { useDetailsSheet } from './useDetailsSheet';
import { useFolderListing } from './useFolderListing';
import { useFolderSelection } from './useFolderSelection';
import { useFolderStack } from './useFolderStack';
import { useDeleteFlow } from './useDeleteFlow';
import { useFolderTransfer } from './useFolderTransfer';
import { useRenameFlow } from './useRenameFlow';
import { useViewOptions } from './useViewOptions';

/**
 * Everything the folder screen needs: listing, view options, filters, labels, sheet state and
 * handlers. `FolderBrowser` only lays these out.
 *
 * @param location - The folder to show.
 * @param title - Optional title override (e.g. "Internal storage" at the root).
 * @returns Grouped state and handlers (including `selection`), plus the sheet refs
 *   (`viewSheet`, `newSheet`, `infoSheet`, `actionsSheet`, `renameSheet`, `batchSheet`,
 *   `deleteSheet`, `conflictSheet`, `destSheet`, `compressSheet`, `extractSheet`, `pickSheet`) as
 *   top-level fields; every other
 *   group is plain render state or callbacks.
 */
export function useFolderBrowser(location: Location, title?: string) {
  const key = locationKey(location);
  const isPosix = location.kind === 'posix';
  const posixPath = isPosix ? key : undefined;
  /** Picker folders have no path; their details show the folder's name as the location. */
  const safName = location.kind === 'saf' ? location.name : undefined;

  const stack = useFolderStack();
  const view = useViewOptions(key);
  const { result, entries, reload } = useFolderListing(location, view.options);
  const [chosenFilter, setFilter] = useState<EntryFilter>('all');
  // Sheet refs live here and are returned on their own, never mixed into render state.
  const viewSheet = useRef<SheetHandle>(null);
  const newSheet = useRef<SheetHandle>(null);
  const infoSheet = useRef<SheetHandle>(null);
  const actionsSheet = useRef<SheetHandle>(null);
  const renameSheet = useRef<SheetHandle>(null);
  const batchSheet = useRef<SheetHandle>(null);
  const deleteSheet = useRef<SheetHandle>(null);
  const conflictSheet = useRef<SheetHandle>(null);
  const destSheet = useRef<SheetHandle>(null);
  const tagsSheet = useRef<SheetHandle>(null);
  const toast = useToast();
  const snackbar = useSnackbar();
  const create = useCreateItem(newSheet);
  const details = useDetailsSheet(infoSheet);

  // ---- Derived content ----
  const counts = useMemo(() => filterCounts(entries), [entries]);
  // A filter with nothing left to show (after a delete or move) falls back to All.
  const filter = counts[chosenFilter] > 0 ? chosenFilter : 'all';
  const filtered = useMemo(() => filterEntries(entries, filter), [entries, filter]);
  const rows = useMemo(() => groupRows(filtered, view.options.group), [filtered, view.options.group]);
  const stats = useMemo(() => (result ? folderStats(entries) : null), [result, entries]);
  const existingNames = useMemo(() => new Set(entries.map((e) => e.name)), [entries]);

  // ---- Labels and status ----
  const folderName = title ?? locationName(location);
  const crumbs = useMemo(() => buildBreadcrumbs(location), [location]);
  const locationLabel = [...crumbs.map((c) => c.label), folderName].join(' / ');
  const restricted = isPosix && isRestrictedPath(key);
  const failed = !!result && result.errorCode !== 0;
  const readable = !restricted && !failed;

  // ---- Handlers ----
  const childPath = useCallback((entry: FileEntry) => (posixPath ? joinPath(posixPath, entry.name) : undefined), [posixPath]);
  const showDetails = details.show;
  // A new archive or extracted folder appears in the listing; selection ends like other operations.
  const exitRef = useRef<() => void>(() => {});
  const archives = useArchiveSheets({
    showToast: toast.show,
    onChanged: () => {
      reload();
      exitRef.current();
    },
  });

  const selection = useFolderSelection({
    entries,
    visible: filtered,
    names: existingNames,
    childPath,
    safName,
    showDetails,
    actionsSheet,
    renameSheet,
    batchSheet,
    deleteSheet,
    destSheet,
    tagsSheet,
    canModify: isPosix && readable,
    folderPath: posixPath,
    archives,
  });
  const { selecting, toggle: toggleSelected, exit: exitSelection, targets } = selection;
  useEffect(() => {
    exitRef.current = exitSelection;
  }, [exitSelection]);
  const { onRenamed, onBatchRenamed } = useRenameFlow({ targets, reload, exitSelection, showToast: toast.show });
  const { paste, transfer } = useFolderTransfer({
    folder: posixPath ?? '',
    folderName,
    entries,
    draft: selection.transferDraft,
    conflictSheet,
    reload,
    exitSelection,
    showToast: toast.show,
  });
  const { onDeleted } = useDeleteFlow({ reload, exitSelection, showToast: toast.show, showSnackbar: snackbar.show });

  /**
   * Tap: toggles while selecting; otherwise folders open and files open in a viewer or another
   * app. Picker files (no path) and files nothing could open show their details.
   */
  const openEntry = useCallback(
    (entry: FileEntry) => {
      if (selecting) {
        toggleSelected(entry.name);
        return;
      }
      const path = childPath(entry);
      if (entry.kind === 'directory') {
        if (path) openFolder(path, stack);
        return;
      }
      if (path && openFile(path)) return;
      showDetails({ entry, path, location: safName });
    },
    [childPath, safName, showDetails, selecting, toggleSelected, stack],
  );

  const flipOrder = () => view.update({ order: view.options.order === 'a' ? 'b' : 'a' });

  /** More: this folder's details, plus the actions that have no button on screen. */
  const showFolderDetails = () => {
    const actions = folderActions({
      writablePath: readable ? posixPath : undefined,
      showHidden: view.options.showHidden,
      onCreate: create.start,
      onViewOptions: () => viewSheet.current?.present(),
      onToggleHidden: () => view.update({ showHidden: !view.options.showHidden }),
      onRefresh: reload,
    });
    showDetails(folderDetailsTarget(folderName, posixPath, entries.length, result && !failed ? (stats ?? undefined) : undefined), actions);
  };

  return {
    key,
    isPosix,
    posixPath,
    view,
    listing: { result, entries, filtered, rows, existingNames, reload },
    filter: { value: filter, counts, set: setFilter, flipOrder },
    labels: { folderName, crumbs, locationLabel, summary: folderSummary(stats) },
    status: { restricted, failed, readable },
    viewSheet,
    newSheet,
    infoSheet,
    actionsSheet,
    renameSheet,
    batchSheet,
    deleteSheet,
    conflictSheet,
    destSheet,
    tagsSheet,
    compressSheet: archives.compressSheet,
    extractSheet: archives.extractSheet,
    pickSheet: archives.pickSheet,
    archives: archives.state,
    create,
    details: details.details,
    selection,
    paste,
    transfer,
    operations: { targets, onRenamed, onBatchRenamed, onDeleted },
    feedback: { toast: toast.message, snackbar: snackbar.snackbar, actSnackbar: snackbar.act },
    actions: { openEntry, longPressEntry: selection.handleLongPress, showFolderDetails },
  };
}
