import type { SearchHit } from 'pandora-core';

import type { FolderSort, Layout, Order } from '@/features/browse/types';

/** Section grouping of a category list; `source` groups by where files came from (Camera, WhatsApp…). */
export type CategoryGroupBy = 'none' | 'source' | 'date' | 'size';

/** Saved view of a category screen (one per category). */
export interface CategoryView {
  layout: Layout;
  sort: FolderSort;
  order: Order;
  group: CategoryGroupBy;
  /** Include files in hidden folders (WhatsApp .Statuses, .thumbnails). */
  showHidden: boolean;
}

/** A file in a category, with its absolute path and location label. */
export interface CategoryItem {
  hit: SearchHit;
  path: string;
  /** Friendly location, e.g. "Camera", "WhatsApp", "Downloads". */
  source: string;
}

/** A location chip: label and how many files (after the hidden-files toggle) are there. */
export interface SourceCount {
  source: string;
  count: number;
}

/** A flattened list row: a section header or a file. */
export type CategoryRow = { type: 'header'; key: string; title: string } | { type: 'item'; key: string; item: CategoryItem };
