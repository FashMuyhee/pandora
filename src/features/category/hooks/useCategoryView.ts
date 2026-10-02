import type { FileCategory } from 'pandora-core';
import { useCallback } from 'react';

import { keys, usePersisted } from '@/lib/store';

import { DEFAULT_CATEGORY_VIEW } from '../constants';
import type { CategoryView } from '../types';

/**
 * Saved view options of one category screen (each category keeps its own).
 *
 * @param category - Category the screen lists.
 * @returns `view` (with defaults filled in), `setView(next)` and `update(patch)`.
 */
export function useCategoryView(category: FileCategory) {
  const [saved, setView] = usePersisted<Partial<CategoryView>>(`${keys.categoryView}.${category}`, {});
  const view: CategoryView = { ...DEFAULT_CATEGORY_VIEW, ...saved };
  const update = useCallback((patch: Partial<CategoryView>) => setView((prev) => ({ ...prev, ...patch })), [setView]);
  return { view, setView, update };
}
