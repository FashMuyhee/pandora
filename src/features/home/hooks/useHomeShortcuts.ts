import type { SearchHit } from 'pandora-core';
import { useCallback } from 'react';

import { useFavouriteFiles } from '@/features/favourites/hooks/useFavouriteFiles';
import { usePins } from '@/features/pins/hooks/usePins';
import type { Pin } from '@/features/pins/types';
import { openFile } from '@/features/viewer/services/openFile';
import { dirname, joinPath } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

import { FAVOURITES_COUNT } from '../constants';
import { useRecentFiles } from './useRecentFiles';

/**
 * Home's shortcuts: recent files, favourites and pins, with what tapping them does. Files open in a viewer
 * or another app, falling back to the folder that holds them.
 *
 * @param root - Internal storage root, or undefined while unknown.
 * @param scannedAt - When the last storage walk finished (refreshes recents).
 * @returns `recents`, `favourites`, `pins`, `openRecent(hit)` (also opens favourites) and `openPin(pin)`.
 */
export function useHomeShortcuts(root: string | undefined, scannedAt: number | null) {
  const recents = useRecentFiles(root, scannedAt);
  const favourites = useFavouriteFiles(FAVOURITES_COUNT);
  const { pins } = usePins(root);
  const openRecent = useCallback((hit: SearchHit) => {
    if (!openFile(joinPath(hit.parentPath, hit.entry.name))) openFolder(hit.parentPath);
  }, []);
  const openPin = useCallback((pin: Pin) => {
    if (pin.folder) openFolder(pin.path);
    else if (!openFile(pin.path)) openFolder(dirname(pin.path));
  }, []);
  return { recents, favourites, pins, openRecent, openPin };
}
