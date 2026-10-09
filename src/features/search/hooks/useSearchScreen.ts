import { useCallback, useMemo, useState } from 'react';

import { useStorageAccess } from '@/features/access/hooks/useStorageAccess';
import { primaryRoot } from '@/features/access/utils/volumes';
import { useSearchIndex } from '@/features/storage/hooks/useSearchIndex';

import type { SearchFilterKey, SearchFilters, SearchGroup } from '../types';
import { buildResultRows, groupHits, searchSummary } from '../utils/results';
import { useNameSearch } from './useNameSearch';

/** Route params of the search screen. */
export interface SearchScreenParams {
  /** Folder the search was opened from; enables the "This folder" pill. */
  folderRoot?: string;
  /** Prefilled query. */
  initialQuery?: string;
}

/**
 * State for the search screen: input, filter pills, debounced search, grouping and summary.
 *
 * @param params - Route params.
 * @returns `input` (text, set), `filters` (state, toggle, folder scope available), `rows`,
 *   `toggleGroup`, `summary`, `elapsedMs`, `highlight` (query the rows were found for),
 *   `query` (trimmed), `noMatches` and `filtered` (some filter pill is on).
 */
export function useSearchScreen({ folderRoot, initialQuery }: SearchScreenParams) {
  const { mode } = useStorageAccess();
  const hasAccess = mode === 'all';
  const [text, setText] = useState(initialQuery ?? '');
  const [filters, setFilters] = useState<SearchFilters>({ type: false, date: false, size: false, loc: !!folderRoot });
  const [expanded, setExpanded] = useState<Partial<Record<SearchGroup, boolean>>>({});
  // Searches wait for the name index; after the first launch that is a quick snapshot load.
  const indexReady = useSearchIndex(hasAccess);

  const query = text.trim();
  const root = filters.loc && folderRoot ? folderRoot : primaryRoot();
  const latest = useNameSearch(root, query, hasAccess && indexReady);
  const result = query && hasAccess ? latest : null;

  const groups = useMemo(() => groupHits(result?.hits ?? [], filters), [result, filters]);
  const rows = useMemo(() => buildResultRows(groups, expanded), [groups, expanded]);
  const upToDate = !!result && result.query === query && result.root === root;

  const toggleFilter = useCallback((key: SearchFilterKey) => setFilters((f) => ({ ...f, [key]: !f[key] })), []);
  const toggleGroup = useCallback((group: SearchGroup) => setExpanded((e) => ({ ...e, [group]: !(e[group] ?? false) })), []);

  return {
    input: { text, setText },
    filters: { state: filters, toggle: toggleFilter, canScopeToFolder: !!folderRoot },
    rows,
    toggleGroup,
    summary: searchSummary({ query, hasAccess, indexReady, upToDate, total: groups.total, truncated: !!result?.truncated }),
    elapsedMs: result && query ? result.ms : null,
    // Highlight the query the results were found for, so typing doesn't re-render every row.
    highlight: result?.query ?? '',
    query,
    noMatches: !!query && upToDate && groups.total === 0,
    filtered: filters.type || filters.date || filters.size || (filters.loc && !!folderRoot),
  };
}
