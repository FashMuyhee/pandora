import { useCallback } from 'react';

import { keys, usePersisted } from '@/lib/store';

import { toggleFavourite } from '../services/favourites';
import type { Favourite } from '../types';

/**
 * Whether one file is a favourite; re-renders when it is added, removed, renamed or trashed.
 *
 * @param path - Absolute path of the file, or undefined while unknown.
 * @returns `favourite` and `toggle()`, which returns whether the file is a favourite afterwards.
 */
export function useFavourite(path: string | undefined) {
  const [favourites] = usePersisted<Favourite[]>(keys.favourites, []);
  const favourite = !!path && favourites.some((f) => f.path === path);
  const toggle = useCallback(() => (path ? toggleFavourite(path) : false), [path]);
  return { favourite, toggle };
}
