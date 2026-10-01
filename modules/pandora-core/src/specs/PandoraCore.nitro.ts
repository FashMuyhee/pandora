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
  /** Direct children of a folder when `countChildren` was set; -1 otherwise. */
  childCount: number;
}

export interface ListOptions {
  includeHidden?: boolean;
  followSymlinks?: boolean;
  sortKey?: SortKey;
  descending?: boolean;
  foldersFirst?: boolean;
  /** Count each folder's direct children (for "24 items" meta). */
  countChildren?: boolean;
}

export interface ListResult {
  entries: FileEntry[];
  /** 0 on success, otherwise the POSIX errno. */
  errorCode: number;
  error: string;
}

export interface SearchHit {
  /** Folder containing the match. */
  parentPath: string;
  entry: FileEntry;
}

export interface SearchOptions {
  includeHidden?: boolean;
  limit?: number;
  maxDepth?: number;
}

export interface SearchResult {
  hits: SearchHit[];
  truncated: boolean;
  scanned: number;
  /** Answered from the in-memory index rather than a walk of the disk. */
  indexed: boolean;
}

export interface CategoryTotal {
  bytes: number;
  files: number;
  /** Most recently modified visible file (for previews); empty when there is none. */
  latestPath: string;
}

export interface IndexInfo {
  /** Indexed root; empty when no index is loaded. */
  root: string;
  entries: number;
  builtAtMs: number;
}

export interface CategoryScan {
  photos: CategoryTotal;
  videos: CategoryTotal;
  audio: CategoryTotal;
  documents: CategoryTotal;
  apps: CategoryTotal;
  archives: CategoryTotal;
  other: CategoryTotal;
  totalBytes: number;
  totalFiles: number;
  folders: number;
}

/** An item in Pandora's trash (one trash per volume, under <volume>/.Pandora/Trash). */
export interface TrashRecord {
  id: string;
  /** Name the item had before it was trashed. */
  name: string;
  originalPath: string;
  deletedAtMs: number;
  /** Bytes, recursive for folders, measured when trashed. */
  size: number;
  kind: EntryKind;
}

export interface TrashMove {
  /** Trash id; empty when the move failed. */
  id: string;
  /** 0 or POSIX errno. */
  error: number;
}

export interface TrashRestore {
  /** 0 or POSIX errno. */
  error: number;
  /** Where it landed: the original path, or "name (1).ext" when that was taken. */
  restoredPath: string;
}

export type TransferMode = 'copy' | 'move';

/** One thing to copy or move; `destination` is the final path (conflicts already resolved). */
export interface TransferItem {
  source: string;
  destination: string;
  /** Replace what's at `destination` (files replaced, folders merged). */
  overwrite: boolean;
}

export type TransferState = 'running' | 'done' | 'cancelled';

/** Live progress of a transfer job. */
export interface TransferStatus {
  state: TransferState;
  bytesDone: number;
  bytesTotal: number;
  itemsDone: number;
  itemsTotal: number;
  /** File being copied right now; empty when idle. */
  currentName: string;
  /** One errno per item once finished (0 = done); empty while running. */
  errors: number[];
}

export interface PandoraCore extends HybridObject<{ android: 'c++' }> {
  readonly version: string;
  /** Lists and sorts a directory on a background thread. */
  listDirectory(path: string, options?: ListOptions): Promise<ListResult>;
  /** Re-sorts entries already in JS (e.g. after the user changes the sort). */
  sortEntries(entries: FileEntry[], sortKey: SortKey, descending: boolean, foldersFirst: boolean): FileEntry[];
  /**
   * Case-insensitive name search under `root`, on a background thread. Answered from the name
   * index when it covers `root` (milliseconds), otherwise by walking the disk.
   */
  searchByName(root: string, query: string, options?: SearchOptions): Promise<SearchResult>;
  /**
   * One walk of `root` that rebuilds the name index (saved to `snapshotFile`) and sums file sizes
   * per category (storage bar, analyzer).
   */
  indexStorage(root: string, snapshotFile: string): Promise<CategoryScan>;
  /**
   * Updates the loaded name index for changes Pandora made (so new names are searchable right
   * away) and saves it to `snapshotFile`. No-op when no index is loaded.
   */
  updateIndex(removed: string[], added: string[], snapshotFile: string): Promise<void>;
  /** Loads a saved index snapshot unless one is already in memory; `entries` is 0 if none. */
  loadIndex(snapshotFile: string): Promise<IndexInfo>;
  /** mkdir; returns 0 or the POSIX errno (17 = already exists). */
  createFolder(path: string): number;
  /** Creates an empty file without overwriting; returns 0 or errno. */
  createFile(path: string): number;
  /** Rejects names with / \\ : * ? " < > |, control chars, trailing dot/space, "." and "..". */
  isValidName(name: string): boolean;
  /**
   * Renames `from` to `to` (full paths), never replacing an existing entry; a case-only change
   * is allowed. Returns 0 or the POSIX errno (17 = target taken, 2 = source missing).
   */
  renameEntry(from: string, to: string): number;
  /**
   * Renames from[i] -> to[i] on a background thread, in two phases so names can swap within the
   * batch. Resolves to one errno per item (0 = renamed); failed items keep their original name.
   */
  renameBatch(from: string[], to: string[]): Promise<number[]>;
  /** Moves each path into `trashRoot` (same volume, so it is a rename). One result per path. */
  moveToTrash(paths: string[], trashRoot: string): Promise<TrashMove[]>;
  /** Everything in `trashRoot`, newest first. */
  listTrash(trashRoot: string): Promise<TrashRecord[]>;
  /** Puts items back where they came from (never overwriting). One result per id. */
  restoreFromTrash(trashRoot: string, ids: string[]): Promise<TrashRestore[]>;
  /** Permanently deletes trashed items. One errno per id. */
  deleteFromTrash(trashRoot: string, ids: string[]): Promise<number[]>;
  /** Permanently deletes items trashed before `cutoffMs`; resolves to how many were removed. */
  purgeTrash(trashRoot: string, cutoffMs: number): Promise<number>;
  /** Permanently deletes files or folders (recursively). One errno per path. */
  deletePermanently(paths: string[]): Promise<number[]>;
  /**
   * Starts copying or moving items on a background thread. Returns a job id to poll with
   * `transferStatus` and stop with `cancelTransfer`.
   */
  startTransfer(items: TransferItem[], mode: TransferMode): string;
  /** Progress of a job (cheap; safe to poll several times a second). */
  transferStatus(jobId: string): TransferStatus;
  /** Asks a job to stop; the interrupted item is cleaned up. */
  cancelTransfer(jobId: string): void;
}
