import type { HybridObject } from 'react-native-nitro-modules';

export type EntryKind = 'file' | 'directory' | 'symlink' | 'other';
export type SortKey = 'name' | 'size' | 'modified' | 'kind';

export interface FileEntry {
  name: string;
  kind: EntryKind;
  /** Bytes; 0 for directories. */
  size: number;
  /** Milliseconds since the Unix epoch. */
  modifiedMs: number;
  hidden: boolean;
  isSymlink: boolean;
}

export interface ListOptions {
  includeHidden?: boolean;
  followSymlinks?: boolean;
  sortKey?: SortKey;
  descending?: boolean;
  foldersFirst?: boolean;
}

export interface ListResult {
  entries: FileEntry[];
  /** 0 on success, otherwise the POSIX errno. */
  errorCode: number;
  error: string;
}

export interface PandoraCore extends HybridObject<{ android: 'c++' }> {
  readonly version: string;
  /** Lists and sorts a directory on a background thread. */
  listDirectory(path: string, options?: ListOptions): Promise<ListResult>;
  /** Re-sorts entries already in JS (e.g. after the user changes the sort). */
  sortEntries(entries: FileEntry[], sortKey: SortKey, descending: boolean, foldersFirst: boolean): FileEntry[];
}
