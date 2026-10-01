import type { SortKey } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';
import type { FileKind } from '@/lib/files';

import type { EntryFilter, GroupBy, Layout, ViewOptions } from './types';

/** Quick filter chips above the folder list. */
export const ENTRY_FILTERS: { value: EntryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'images', label: 'Images' },
  { value: 'docs', label: 'Docs' },
];

/** View used by folders without saved settings. */
export const DEFAULT_VIEW_OPTIONS: ViewOptions = {
  layout: 'list',
  sort: 'modified',
  order: 'a',
  group: 'none',
  foldersFirst: true,
  showHidden: false,
};

/** Layout choices in the View options sheet. */
export const LAYOUTS: { value: Layout; label: string; icon: IconName }[] = [
  { value: 'list', label: 'List', icon: 'listBullets' },
  { value: 'grid', label: 'Grid', icon: 'grid' },
  { value: 'gallery', label: 'Gallery', icon: 'gallery' },
];

/** Columns per layout. */
export const LAYOUT_COLUMNS: Record<Layout, number> = { list: 1, grid: 3, gallery: 2 };

/** Sort keys in sheet order. */
export const SORT_KEYS: SortKey[] = ['name', 'modified', 'size', 'kind'];

/** Group-by choices in the View options sheet. */
export const GROUPS: { value: GroupBy; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'date', label: 'Date' },
  { value: 'type', label: 'Type' },
  { value: 'size', label: 'Size' },
];

/** Sort names in the View options sheet. */
export const SORT_LABELS: Record<SortKey, string> = {
  name: 'Name',
  modified: 'Date modified',
  size: 'Size',
  kind: 'Type',
};

/** Short sort names for the chip in the folder header. */
export const SORT_CHIP: Record<SortKey, string> = {
  name: 'Name',
  modified: 'Recent',
  size: 'Size',
  kind: 'Type',
};

/** Order segment labels per sort (View options artboard). */
export const ORDER_LABELS: Record<SortKey, [string, string]> = {
  name: ['A to Z', 'Z to A'],
  modified: ['Newest first', 'Oldest first'],
  size: ['Largest first', 'Smallest first'],
  kind: ['A to Z', 'Z to A'],
};

/** Section titles when grouping by type. */
export const KIND_TITLES: Record<FileKind, string> = {
  folder: 'Folders',
  image: 'Images',
  video: 'Videos',
  audio: 'Audio',
  pdf: 'PDFs',
  sheet: 'Spreadsheets',
  doc: 'Documents',
  apk: 'Apps',
  archive: 'Archives',
  other: 'Other',
};
