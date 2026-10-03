/** Reads a collection's files from the native name index. */

import { getPandoraCore, type CategoryFiles, type SearchHit } from 'pandora-core';

import { fetchCleanGroup } from '@/features/clean/services/cleanQueries';
import type { CollectionKind } from '@/lib/navigation';

import { CATEGORY_LIMIT, LARGE_FILE_BYTES, RECENT_LIMIT } from '../constants';

/**
 * Wraps a plain list of hits as a listing with totals.
 *
 * @param hits - Files to list.
 * @param truncated - More files exist than were returned.
 * @returns The listing.
 */
export function hitsListing(hits: SearchHit[], truncated = false): CategoryFiles {
  return { hits, files: hits.length, bytes: hits.reduce((n, h) => n + h.entry.size, 0), truncated };
}

/**
 * Lists a collection from the index (off the JS thread). Favourites aren't in the index; they
 * come from `useFavouriteFiles` instead.
 *
 * @param kind - Collection to list (not `favourites` or `tagged`, which are saved lists).
 * @param root - Storage root.
 * @returns The listing, empty when no index covers `root`.
 */
export async function fetchCollection(kind: Exclude<CollectionKind, 'favourites' | 'tagged'>, root: string): Promise<CategoryFiles> {
  const core = getPandoraCore();
  if (kind === 'large') return core.largeFiles(root, LARGE_FILE_BYTES, CATEGORY_LIMIT);
  if (kind === 'oldDownloads' || kind === 'installedApks' || kind === 'screenshots' || kind === 'thumbnails') return fetchCleanGroup(kind, root);
  if (kind === 'recent') {
    const hits = await core.recentFiles(root, RECENT_LIMIT);
    return hitsListing(hits, hits.length >= RECENT_LIMIT);
  }
  return core.categoryFiles(root, kind, CATEGORY_LIMIT);
}
