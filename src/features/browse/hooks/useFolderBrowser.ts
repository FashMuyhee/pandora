import type { FileEntry } from 'pandora-core';
import { useCallback, useMemo, useRef, useState } from 'react';

import type { SheetHandle } from '@/components/sheet/Sheet';
import { isRestrictedPath, joinPath } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

import type { EntryFilter, Location } from '../types';
import { buildBreadcrumbs, locationKey, locationName } from '../utils/breadcrumbs';
import { entryActions, folderActions, folderDetailsTarget } from '../utils/entryActions';
import { groupRows } from '../utils/groupRows';
import { filterEntries, folderStats, folderSummary } from '../utils/listing';
import { useCreateItem } from './useCreateItem';
import { useDetailsSheet } from './useDetailsSheet';
import { useFolderListing } from './useFolderListing';
import { useViewOptions } from './useViewOptions';

/**
 * Everything the folder screen needs: listing, view options, filters, labels, sheet state and
 * handlers. `FolderBrowser` only lays these out.
 *
 * @param location - The folder to show.
 * @param title - Optional title override (e.g. "Internal storage" at the root).
 * @returns Grouped state and handlers, plus the three sheet refs (`viewSheet`, `newSheet`,
 *   `infoSheet`) as top-level fields; every other group is plain render state or callbacks.
 */
export function useFolderBrowser(location: Location, title?: string) {
  const key = locationKey(location);
  const isPosix = location.kind === 'posix';
  const posixPath = isPosix ? key : undefined;
  /** Picker folders have no path; their details show the folder's name as the location. */
  const safName = location.kind === 'saf' ? location.name : undefined;

  const view = useViewOptions(key);
  const { result, entries, reload } = useFolderListing(location, view.options);
  const [filter, setFilter] = useState<EntryFilter>('all');
  // Sheet refs live here and are returned on their own, never mixed into render state.
  const viewSheet = useRef<SheetHandle>(null);
  const newSheet = useRef<SheetHandle>(null);
  const infoSheet = useRef<SheetHandle>(null);
  const create = useCreateItem(newSheet);
  const details = useDetailsSheet(infoSheet);

  // ---- Derived content ----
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

  /** Tap: folders open, files show their details. */
  const openEntry = useCallback(
    (entry: FileEntry) => {
      const path = childPath(entry);
      if (entry.kind === 'directory') {
        if (path) openFolder(path);
        return;
      }
      showDetails({ entry, path, location: safName });
    },
    [childPath, safName, showDetails],
  );

  /** Long press: details plus entry actions. */
  const showEntryDetails = useCallback(
    (entry: FileEntry) => {
      const path = childPath(entry);
      showDetails({ entry, path, location: safName }, entryActions(entry, path));
    },
    [childPath, safName, showDetails],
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
    filter: { value: filter, set: setFilter, flipOrder },
    labels: { folderName, crumbs, locationLabel, summary: folderSummary(stats) },
    status: { restricted, failed, readable },
    viewSheet,
    newSheet,
    infoSheet,
    create,
    details: details.details,
    actions: { openEntry, showEntryDetails, showFolderDetails },
  };
}
