
import type { IconName } from '@/components/ui/Icon';
import type { FileKind } from '@/lib/files';

import type { EntryFilter, FilterGroup, FolderSort, GroupBy, Layout, ViewOptions } from './types';

/** Quick filter chips above the folder list, in display order. Only types the folder holds are shown. */
export const ENTRY_FILTERS: { value: EntryFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'folders', label: 'Folders' },
  { value: 'images', label: 'Images' },
  { value: 'videos', label: 'Videos' },
  { value: 'audio', label: 'Audio' },
  { value: 'docs', label: 'Docs' },
  { value: 'apps', label: 'Apps' },
  { value: 'archives', label: 'Archives' },
  { value: 'other', label: 'Other' },
];

/** Which filter chip each file kind falls under (PDFs, sheets and documents share "Docs"). */
export const FILTER_GROUP_OF_KIND: Record<FileKind, FilterGroup> = {
  folder: 'folders',
  image: 'images',
  video: 'videos',
  audio: 'audio',
  pdf: 'docs',
  sheet: 'docs',
  doc: 'docs',
  apk: 'apps',
  archive: 'archives',
  other: 'other',
};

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
export const SORT_KEYS: FolderSort[] = ['name', 'modified', 'created', 'size', 'kind'];

/** Group-by choices in the View options sheet. */
export const GROUPS: { value: GroupBy; label: string }[] = [
  { value: 'none', label: 'None' },
  { value: 'date', label: 'Date' },
  { value: 'type', label: 'Type' },
  { value: 'size', label: 'Size' },
];

/** Sort names in the View options sheet. */
export const SORT_LABELS: Record<FolderSort, string> = {
  name: 'Name',
  modified: 'Date modified',
  created: 'Date created',
  size: 'Size',
  kind: 'Type',
};

/** Short sort names for the chip in the folder header. */
export const SORT_CHIP: Record<FolderSort, string> = {
  name: 'Name',
  modified: 'Recent',
  created: 'Created',
  size: 'Size',
  kind: 'Type',
};

/** Order segment labels per sort (View options artboard). */
export const ORDER_LABELS: Record<FolderSort, [string, string]> = {
  name: ['A to Z', 'Z to A'],
  modified: ['Newest first', 'Oldest first'],
  created: ['Newest first', 'Oldest first'],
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

/** Every file action the selection bar and Actions sheet can offer. */
export type FileActionKey =
  | 'copy'
  | 'move'
  | 'share'
  | 'delete'
  | 'more'
  | 'pin'
  | 'rename'
  | 'openWith'
  | 'compress'
  | 'extract'
  | 'tag'
  | 'vault'
  | 'details';

/** Label, icon and tone of each file action (Selection and Actions artboards). */
export const FILE_ACTIONS: Record<
  FileActionKey,
  { label: string; icon: IconName; destructive?: boolean; hint?: string; /** Label while the toggle is on. */ activeLabel?: string }
> = {
  copy: { label: 'Copy', icon: 'copy' },
  move: { label: 'Move', icon: 'move' },
  share: { label: 'Share', icon: 'share' },
  delete: { label: 'Delete', icon: 'trash', destructive: true },
  more: { label: 'More', icon: 'more' },
  pin: { label: 'Pin', icon: 'pin', activeLabel: 'Pinned' },
  rename: { label: 'Rename', icon: 'rename' },
  openWith: { label: 'Open with', icon: 'openWith' },
  compress: { label: 'Compress', icon: 'archive', hint: 'zip · 7z' },
  extract: { label: 'Extract', icon: 'extract', hint: 'zip · 7z · tar' },
  tag: { label: 'Add tag', icon: 'tag' },
  vault: { label: 'Move to Vault', icon: 'vault', hint: 'Encrypted' },
  details: { label: 'Details & checksums', icon: 'info' },
};

/**
 * Actions that work today. Everything else shows dimmed with "Soon"; each slice adds its keys
 * here as the operation lands (rename → M2 slice 2, … compress / extract → M4 archives).
 */
export const READY_ACTIONS: ReadonlySet<FileActionKey> = new Set([
  'more',
  'details',
  'rename',
  'delete',
  'copy',
  'move',
  'pin',
  'openWith',
  'share',
  'compress',
  'extract',
  'tag',
  'vault',
]);

/** Actions that only make sense for some items (Extract: archives; Move to Vault: files); hidden, not dimmed, without a handler. */
export const CONTEXTUAL_ACTIONS: ReadonlySet<FileActionKey> = new Set(['extract', 'vault']);

/** Actions that switch something on and off (drawn filled while on, run without closing the sheet). */
export const TOGGLE_ACTIONS: ReadonlySet<FileActionKey> = new Set(['pin']);

/** Buttons of the floating selection bar, in order. */
export const SELECTION_BAR_ACTIONS: FileActionKey[] = ['copy', 'move', 'share', 'delete', 'more'];

/** Round quick buttons at the top of the Actions sheet. */
export const QUICK_ACTIONS: FileActionKey[] = ['share', 'copy', 'move', 'pin'];

/** Rows of the Actions sheet for a single item. */
export const SINGLE_ITEM_ACTIONS: FileActionKey[] = ['rename', 'openWith', 'extract', 'compress', 'tag', 'vault', 'details', 'delete'];

/** Rows of the Actions sheet when several items are selected. */
export const MULTI_ITEM_ACTIONS: FileActionKey[] = ['rename', 'compress', 'tag', 'vault', 'delete'];
