import { useFocusEffect } from 'expo-router';
import type { CategoryFiles } from 'pandora-core';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useFavouriteFiles } from '@/features/favourites/hooks/useFavouriteFiles';
import { useTaggedFiles } from '@/features/tags/hooks/useTaggedFiles';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';
import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import type { CollectionKind } from '@/lib/navigation';

import { fetchCollection, hitsListing } from '../services/collectionFiles';

/**
 * Every file of a collection on internal storage. Index-backed collections (categories, large
 * files, recents) re-query on focus and after any change Pandora makes, once the index has it;
 * favourites and tags follow their saved lists.
 *
 * @param kind - Collection to list.
 * @param tag - Tag id, for `tagged`.
 * @returns `listing` (null while the index loads, or without All files access) and `reload()`.
 */
export function useCollectionFiles(kind: CollectionKind, tag?: string) {
  const { mode } = useStorageAccess();
  const isFavourites = kind === 'favourites';
  const isTagged = kind === 'tagged';
  const ready = useSearchIndex(mode === 'all' && !isFavourites && !isTagged);
  const [indexed, setIndexed] = useState<CategoryFiles | null>(null);
  // Hooks can't be skipped, so other collections ask for no favourites.
  const favourites = useFavouriteFiles(isFavourites ? Infinity : 0);
  const tagged = useTaggedFiles(isTagged ? (tag ?? null) : null);

  const reload = useCallback(() => {
    if (!ready || kind === 'favourites' || kind === 'tagged') return;
    void fetchCollection(kind, primaryRoot()).then(setIndexed);
  }, [ready, kind]);

  useFocusEffect(reload);
  useEffect(() => subscribeFileChanges(reload), [reload]);

  const savedListing = useMemo(
    () => (isFavourites ? hitsListing(favourites) : isTagged ? hitsListing(tagged) : null),
    [isFavourites, isTagged, favourites, tagged],
  );
  return { listing: isFavourites || isTagged ? savedListing : indexed, reload };
}
