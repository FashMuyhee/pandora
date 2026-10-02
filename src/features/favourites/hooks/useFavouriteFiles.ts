import { useFocusEffect } from 'expo-router';
import type { SearchHit } from 'pandora-core';
import { useCallback, useMemo, useState } from 'react';

import { keys, usePersisted } from '@/lib/store';

import { statFavourite } from '../services/favourites';
import type { Favourite } from '../types';

/**
 * The newest favourites that still exist, as listing entries. Re-reads the disk when the list
 * changes and on focus (a favourite may have been deleted by another app).
 *
 * @param limit - How many to return at most.
 * @returns Favourites, most recently added first.
 */
export function useFavouriteFiles(limit: number): SearchHit[] {
  const [favourites] = usePersisted<Favourite[]>(keys.favourites, []);
  const [focusTick, setFocusTick] = useState(0);
  useFocusEffect(useCallback(() => setFocusTick((t) => t + 1), []));

  return useMemo(() => {
    void focusTick;
    const hits: SearchHit[] = [];
    // Newest first; stat only until the limit is met (sync calls, so keep them few).
    for (let i = favourites.length - 1; i >= 0 && hits.length < limit; i--) {
      const hit = statFavourite(favourites[i]!.path);
      if (hit) hits.push(hit);
    }
    return hits;
  }, [favourites, limit, focusTick]);
}
