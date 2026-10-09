/** Checks, just before extra copies go to the Trash, that each group's kept copy is still there. */

import { getPandoraCore } from 'pandora-core';

import { basename, dirname } from '@/lib/files';

import type { KeepChoice, ReviewGroup } from '../types';
import { keepChoiceOf } from '../utils/duplicates';

/**
 * Groups whose kept copy is gone or no longer the scanned size: deleted, renamed or rewritten by
 * another app since the scan. Trashing the other copies of such a group could leave no copy at
 * all, so callers leave those groups alone. A folder that can't be read counts as "gone".
 *
 * @param groups - Groups about to be cleaned.
 * @param keep - Choices made so far (missing groups keep their suggested copy).
 * @returns The sha256 of every group that must be skipped.
 */
export async function groupsWithoutKeeper(groups: readonly ReviewGroup[], keep: Readonly<Record<string, KeepChoice>>): Promise<Set<string>> {
  const core = getPandoraCore();
  // One listing per folder: file name -> size.
  const listings = new Map<string, Promise<Map<string, number> | null>>();
  const sizesIn = (dir: string) => {
    let listing = listings.get(dir);
    if (!listing) {
      listing = core
        .listDirectory(dir, { includeHidden: true })
        .then((r) => (r.errorCode === 0 ? new Map(r.entries.filter((e) => e.kind === 'file').map((e) => [e.name, e.size])) : null))
        .catch(() => null);
      listings.set(dir, listing);
    }
    return listing;
  };

  const unsafe = new Set<string>();
  await Promise.all(
    groups.map(async (g) => {
      const kept = keepChoiceOf(g, keep);
      if (kept === 'all') return;
      const sizes = await sizesIn(dirname(kept));
      if (sizes?.get(basename(kept)) !== g.size) unsafe.add(g.sha256);
    }),
  );
  return unsafe;
}
