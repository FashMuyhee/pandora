import type { SearchHit } from 'pandora-core';
import { useCallback } from 'react';

import { usePins } from '@/features/pins/hooks/usePins';
import type { Pin } from '@/features/pins/types';
import { dirname } from '@/lib/files';
import { openFolder } from '@/lib/navigation';

import { useRecentFiles } from './useRecentFiles';

/**
 * Home's shortcuts: recent files and pins, with what tapping them does. Files open the folder
 * that holds them until the viewers land.
 *
 * @param root - Internal storage root, or undefined while unknown.
 * @param scannedAt - When the last storage walk finished (refreshes recents).
 * @returns `recents`, `pins`, `openRecent(hit)` and `openPin(pin)`.
 */
export function useHomeShortcuts(root: string | undefined, scannedAt: number | null) {
  const recents = useRecentFiles(root, scannedAt);
  const { pins } = usePins(root);
  const openRecent = useCallback((hit: SearchHit) => openFolder(hit.parentPath), []);
  const openPin = useCallback((pin: Pin) => openFolder(pin.folder ? pin.path : dirname(pin.path)), []);
  return { recents, pins, openRecent, openPin };
}
