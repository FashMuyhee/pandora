import type { SearchHit } from 'pandora-core';

/** Filter pills above the results. */
export type SearchFilterKey = 'type' | 'date' | 'size' | 'loc';

/** On/off state of every filter pill. */
export type SearchFilters = Record<SearchFilterKey, boolean>;

/** Result sections, in display order (see `GROUP_ORDER`). */
export type SearchGroup = 'Images' | 'Documents' | 'Folders' | 'Everything else';

/** Hits from the core plus how long the search took. */
export interface SearchResult {
  hits: SearchHit[];
  /** True when the core stopped at the result limit. */
  truncated: boolean;
  ms: number;
  /** The query these hits are for (results lag the input while typing). */
  query: string;
  /** The folder searched (switching "This folder" / "Everywhere" re-runs the search). */
  root: string;
}

/** Flattened result list: a header per group, then its (previewed or expanded) hits. */
export type ResultRow =
  | { type: 'group'; key: string; group: SearchGroup; count: number; expanded: boolean }
  | { type: 'hit'; key: string; hit: SearchHit };

/** Hits bucketed by group, after filters. */
export interface GroupedHits {
  total: number;
  list: { group: SearchGroup; hits: SearchHit[] }[];
}
