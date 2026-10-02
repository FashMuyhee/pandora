import { useCallback } from 'react';

import type { CollectionKind } from '@/lib/navigation';
import { keys, usePersisted } from '@/lib/store';

import { COLLECTIONS, DEFAULT_CATEGORY_VIEW } from '../constants';
import type { CategoryView } from '../types';

/**
 * Saved view options of one collection screen (each keeps its own, over its defaults).
 *
 * @param kind - Collection the screen lists.
 * @returns `view` (with defaults filled in), `setView(next)` and `update(patch)`.
 */
export function useCategoryView(kind: CollectionKind) {
  const [saved, setView] = usePersisted<Partial<CategoryView>>(`${keys.categoryView}.${kind}`, {});
  const view: CategoryView = { ...DEFAULT_CATEGORY_VIEW, ...COLLECTIONS[kind].view, ...saved };
  const update = useCallback((patch: Partial<CategoryView>) => setView((prev) => ({ ...prev, ...patch })), [setView]);
  return { view, setView, update };
}
