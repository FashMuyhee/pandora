import type { IconName } from '@/components/ui/Icon';

import type { SearchFilterKey, SearchGroup } from './types';

/** Filter pills: label when off, label when on, icon. */
export const SEARCH_FILTERS: { key: SearchFilterKey; off: string; on: string; icon: IconName }[] = [
  { key: 'type', off: 'Type', on: 'Images, Docs', icon: 'file' },
  { key: 'date', off: 'Any time', on: 'This month', icon: 'grid' },
  { key: 'size', off: 'Any size', on: 'Over 1 MB', icon: 'largeFiles' },
  { key: 'loc', off: 'Everywhere', on: 'This folder', icon: 'folder' },
];

/** Order of result sections. */
export const GROUP_ORDER: SearchGroup[] = ['Images', 'Documents', 'Folders', 'Everything else'];

/** Hits shown per group before "Show all". */
export const PREVIEW_COUNT = 5;

/** Most hits the core returns for one query. */
export const RESULT_LIMIT = 500;

/** Wait after the last keystroke before searching, in ms. */
export const SEARCH_DEBOUNCE_MS = 90;

/** "Over 1 MB" filter threshold, in bytes. */
export const LARGE_FILE_BYTES = 1e6;
