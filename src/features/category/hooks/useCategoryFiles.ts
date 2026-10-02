import { useFocusEffect } from 'expo-router';
import { getPandoraCore, type CategoryFiles, type FileCategory } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { subscribeFileChanges } from '@/features/storage/services/fileChanges';

import { CATEGORY_LIMIT } from '../constants';

/**
 * Every file of one category on internal storage, from the name index (the same data as Home's
 * category totals). Re-queried on focus and after any change Pandora makes (delete, rename,
 * copy, move), once the index has it.
 *
 * @param category - Category to list.
 * @returns `listing` (null while the index loads, or without All files access) and `reload()`.
 */
export function useCategoryFiles(category: FileCategory) {
  const { mode } = useStorageAccess();
  const ready = useSearchIndex(mode === 'all');
  const [listing, setListing] = useState<CategoryFiles | null>(null);

  const reload = useCallback(() => {
    if (!ready) return;
    void getPandoraCore()
      .categoryFiles(primaryRoot(), category, CATEGORY_LIMIT)
      .then(setListing);
  }, [ready, category]);

  useFocusEffect(reload);
  useEffect(() => subscribeFileChanges(reload), [reload]);

  return { listing, reload };
}
