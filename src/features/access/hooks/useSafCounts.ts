import { getStorageAccess } from 'pandora-core';
import { useEffect, useState } from 'react';

import type { GrantedFolder } from '../types';

/**
 * Item counts for granted folders ("24 items"), read off the JS thread.
 *
 * @param folders - Granted folders to count.
 * @returns Map of folder URI → item count; -1 when the folder is unreadable (access lost).
 *   URIs missing from the map are still loading.
 */
export function useSafCounts(folders: GrantedFolder[]): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Keyed by the URIs so a re-parsed (but equal) folder list doesn't re-query.
  const uris = folders.map((f) => f.uri).join('\n');
  useEffect(() => {
    if (!uris) return;
    let alive = true;
    const access = getStorageAccess();
    Promise.all(uris.split('\n').map(async (uri) => [uri, await access.countTree(uri)] as const)).then((pairs) => {
      if (alive) setCounts(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
    };
  }, [uris]);
  return counts;
}
