import { useFocusEffect } from 'expo-router';
import type { SearchHit } from 'pandora-core';
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';

import { statFavourite } from '@/features/favourites/services/favourites';

import { subscribeTags, tagData } from '../services/tagStore';

/**
 * Files carrying a tag that still exist, as listing entries (tagged folders aren't listed).
 * Re-reads the disk when tags change and on focus.
 *
 * @param tagId - Tag to list; null lists nothing.
 * @returns The tagged files.
 */
export function useTaggedFiles(tagId: string | null): SearchHit[] {
  const data = useSyncExternalStore(subscribeTags, tagData);
  const [focusTick, setFocusTick] = useState(0);
  useFocusEffect(useCallback(() => setFocusTick((t) => t + 1), []));

  return useMemo(() => {
    void focusTick;
    if (!tagId) return [];
    const hits: SearchHit[] = [];
    for (const item of data.items) {
      if (!item.tags.includes(tagId)) continue;
      const hit = statFavourite(item.path);
      if (hit) hits.push(hit);
    }
    return hits;
  }, [data, tagId, focusTick]);
}
