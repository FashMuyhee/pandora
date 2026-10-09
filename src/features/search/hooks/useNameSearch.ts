import { getPandoraCore } from 'pandora-core';
import { useEffect, useState } from 'react';

import { RESULT_LIMIT, SEARCH_DEBOUNCE_MS } from '../constants';
import type { SearchResult } from '../types';

/**
 * Debounced name search run by the native core off the JS thread. Stale responses are dropped.
 *
 * @param root - Folder to search under.
 * @param query - Trimmed search text; empty means no search.
 * @param enabled - Searches only run while true (access granted and index ready).
 * @returns The latest result (may lag `query` while typing), or null before the first one.
 */
export function useNameSearch(root: string, query: string, enabled: boolean): SearchResult | null {
  const [result, setResult] = useState<SearchResult | null>(null);

  useEffect(() => {
    if (!query || !enabled) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      const started = Date.now();
      getPandoraCore()
        .searchByName(root, query, { limit: RESULT_LIMIT })
        .then((r) => {
          if (!cancelled) setResult({ hits: r.hits, truncated: r.truncated, ms: Date.now() - started, query, root });
        })
        .catch(() => {
          // A folder that can't be read (gone, or no access) has no matches.
          if (!cancelled) setResult({ hits: [], truncated: false, ms: Date.now() - started, query, root });
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, root, enabled]);

  return result;
}
