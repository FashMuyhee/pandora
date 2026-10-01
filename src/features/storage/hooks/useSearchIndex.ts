import { useEffect, useState } from 'react';

import { primaryRoot } from '@/features/access/utils/volumes';

import { ensureSearchIndex } from '../utils/storageIndex';

/**
 * Prepares the in-memory name index for searching (snapshot load, or first walk).
 *
 * @param enabled - Only prepares when true (i.e. with All files access).
 * @returns True once searches can run against the index.
 */
export function useSearchIndex(enabled: boolean): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (!enabled) return;
    let alive = true;
    ensureSearchIndex(primaryRoot()).finally(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, [enabled]);
  return ready;
}
