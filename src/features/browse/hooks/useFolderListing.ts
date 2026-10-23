import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type FileEntry, type ListResult } from 'pandora-core';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { listSafFolder } from '@/features/access/utils/saf';
import { subscribeMediaChanges } from '@/features/storage/services/mediaChanges';
import { joinPath } from '@/lib/files';
import { useTransitionSettled } from '@/lib/transitions';

import type { Listing, Location, ViewOptions } from '../types';
import { locationKey } from '../utils/breadcrumbs';
import { sameListing } from '../utils/listing';
import { sortByCreated } from '../utils/createdSort';
import { isDescending, nativeSort, sortSignature } from '../utils/viewOptions';
import { useAddedDates } from './useAddedDates';

const NO_ENTRIES: FileEntry[] = [];

/**
 * Lists a folder and keeps it sorted per the view options.
 *
 * - Re-lists whenever the screen regains focus (after creating, or returning from a child).
 * - POSIX folders are listed and sorted by the native core in one pass off the JS thread;
 *   picker folders come from SAF unsorted and are sorted afterwards.
 * - Changing only the sort re-sorts in memory instead of re-listing.
 * - Nothing is returned until the push animation has landed, so the first render never
 *   competes with the transition.
 *
 * @param location - The folder to list.
 * @param options - Current view (sort, order, folders first, hidden files).
 * @returns `result`: the raw listing (null while loading), `entries`: sorted entries,
 *   `reload()`: list again now.
 */
export function useFolderListing(location: Location, options: ViewOptions) {
  const key = locationKey(location);
  const isPosix = location.kind === 'posix';
  const showHidden = options.showHidden;
  const settled = useTransitionSettled();
  const [listing, setListing] = useState<Listing | null>(null);

  const descending = isDescending(options.sort, options.order);
  const sortSig = sortSignature(options);
  // Read by `load` at call time, so a sort change doesn't recreate `load` and re-list.
  const sortRef = useRef({ key: options.sort, descending, foldersFirst: options.foldersFirst, sig: sortSig });
  useEffect(() => {
    sortRef.current = { key: options.sort, descending, foldersFirst: options.foldersFirst, sig: sortSig };
  });

  const load = useCallback(() => {
    let cancelled = false;
    // Keep the previous listing (and skip a render) when nothing on disk changed.
    const commit = (next: Listing) => {
      if (!cancelled) setListing((prev) => (prev && sameListing(prev, next) ? prev : next));
    };
    if (isPosix) {
      const sort = sortRef.current;
      getPandoraCore()
        .listDirectory(key, { includeHidden: showHidden, countChildren: true, sortKey: nativeSort(sort.key), descending: sort.descending, foldersFirst: sort.foldersFirst })
        .then((result) => commit({ result, sortSig: sort.sig }));
    } else {
      listSafFolder(key).then((result) => commit({ result: showHidden ? result : withoutHidden(result), sortSig: null }));
    }
    return () => {
      cancelled = true;
    };
  }, [key, isPosix, showHidden]);

  useFocusEffect(load);
  // Files another app adds here while the folder is on screen (a download) appear without leaving it.
  useFocusEffect(useCallback(() => (isPosix ? subscribeMediaChanges(load) : undefined), [isPosix, load]));

  const sorted = useMemo(() => {
    if (!settled || !listing) return NO_ENTRIES;
    if (listing.sortSig === sortSig) return listing.result.entries;
    return getPandoraCore().sortEntries(listing.result.entries, nativeSort(options.sort), descending, options.foldersFirst);
  }, [settled, listing, sortSig, options.sort, descending, options.foldersFirst]);

  // "Date created" comes from the media library: list by modified time, then re-sort once known.
  const byCreated = options.sort === 'created' && isPosix;
  const filePaths = useMemo(
    () => (byCreated && sorted !== NO_ENTRIES ? sorted.filter((e) => e.kind === 'file').map((e) => joinPath(key, e.name)) : null),
    [byCreated, sorted, key],
  );
  const created = useAddedDates(filePaths);
  const entries = useMemo(
    () => (created ? sortByCreated(sorted, (e) => joinPath(key, e.name), created, descending, options.foldersFirst) : sorted),
    [created, sorted, key, descending, options.foldersFirst],
  );

  const reload = useCallback(() => {
    load();
  }, [load]);

  return { result: settled ? (listing?.result ?? null) : null, entries, reload };
}

/** Drops dot files from a SAF listing (the core filters POSIX listings itself). */
function withoutHidden(result: ListResult): ListResult {
  return { ...result, entries: result.entries.filter((e) => !e.hidden) };
}
