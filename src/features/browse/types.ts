import type { FileEntry, ListResult, SortKey } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';

/** How files can be sorted: the core's keys plus "created" (when the file first appeared on the phone). */
export type FolderSort = SortKey | 'created';

/** A folder the browser can show: a real path, or a folder granted through the system picker. */
export type Location = { kind: 'posix'; path: string } | { kind: 'saf'; uri: string; name: string };

/** A listing plus the sort signature it arrived in (`null`: unsorted, from a picker folder). */
export interface Listing {
  result: ListResult;
  sortSig: string | null;
}

/** Absolute path of an entry (entries from one folder, or from many, e.g. a category list). */
export type PathOf = (entry: FileEntry) => string;

/** File types the quick filter chips split a folder into. */
export type FilterGroup = 'folders' | 'images' | 'videos' | 'audio' | 'docs' | 'apps' | 'archives' | 'other';

/** Quick filter chips above the list: everything, or one file type. */
export type EntryFilter = 'all' | FilterGroup;

/** How entries are drawn. */
export type Layout = 'list' | 'grid' | 'gallery';
/** Section grouping of the list. */
export type GroupBy = 'none' | 'date' | 'type' | 'size';
/** First or second segment of the Order control; its meaning depends on the sort key. */
export type Order = 'a' | 'b';

/** Per-folder (or default) view settings from the View options sheet. */
export interface ViewOptions {
  layout: Layout;
  sort: FolderSort;
  order: Order;
  group: GroupBy;
  foldersFirst: boolean;
  showHidden: boolean;
}

/** A flattened list row: a section header or an entry. */
export type Row = { type: 'header'; key: string; title: string } | { type: 'entry'; key: string; entry: FileEntry };

/** What the details sheet describes. */
export interface DetailsTarget {
  entry: FileEntry;
  /** Absolute path, when known (POSIX folders). */
  path?: string;
  /** Where it lives, shown instead of the parent of `path` (e.g. picker folders). */
  location?: string;
  /** What a folder holds, when it has been listed (the folder on screen). */
  contents?: FolderStats;
}

/** A menu action in the details sheet. */
export interface DetailsAction {
  label: string;
  icon: IconName;
  onPress: () => void;
  /** Trailing note, e.g. the current state of a toggle. */
  hint?: string;
  /** Shown dimmed and not pressable (not built yet). */
  disabled?: boolean;
  /** Drawn in the danger colour (e.g. Move to Trash). */
  destructive?: boolean;
}

/** Subject and actions of the details sheet. */
export interface Details {
  target: DetailsTarget;
  actions: DetailsAction[];
}

/** Totals for the entries of one folder. */
export interface FolderStats {
  folders: number;
  files: number;
  /** Sum of file sizes directly inside (not recursive). */
  bytes: number;
}

/** What the New item sheet creates. */
export type NewKind = 'folder' | 'file';

/** A breadcrumb; `target` is the ancestor path to jump to (absent for non-tappable crumbs). */
export interface Crumb {
  label: string;
  target?: string;
}
