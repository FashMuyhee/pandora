import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type SearchHit } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { loadSearchIndex } from '@/features/storage/utils/storageIndex';

import { RECENT_COUNT } from '../constants';

/**
 * Newest files on internal storage for Home's "Recent" row, read from the name index (no disk
 * walk). Refreshes on focus, when a storage walk finishes, and after in-app file changes.
 *
 * @param root - Internal storage root, or undefined while unknown.
 * @param scannedAt - When the last storage walk finished; a new value refreshes the row.
 * @returns The newest files, most recent first ([] until the index is loaded).
 */
export function useRecentFiles(root: string | undefined, scannedAt: number | null): SearchHit[] {
  const [hits, setHits] = useState<SearchHit[]>([]);

  const refresh = useCallback(() => {
    if (!root) return () => {};
    let live = true;
    loadSearchIndex()
      .then(() => getPandoraCore().recentFiles(root, RECENT_COUNT))
      .then((next) => live && setHits(next))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [root]);

  useFocusEffect(refresh);
  // `scannedAt` is the trigger: a finished walk swapped in a fresh index.
  useEffect(refresh, [refresh, scannedAt]);
  useEffect(() => subscribeFileChanges(() => void refresh()), [refresh]);
  return hits;
}
