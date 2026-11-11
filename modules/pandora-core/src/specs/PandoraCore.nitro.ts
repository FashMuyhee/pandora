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

/** File categories the storage scan sums (classified by extension). */
export type FileCategory = 'photos' | 'videos' | 'audio' | 'documents' | 'apps' | 'archives' | 'other';

/** Every file of one category, newest first (see `categoryFiles`). */
export interface CategoryFiles {
  /** Up to the requested limit. */
  hits: SearchHit[];
  /** All matching files, including those past the limit. */
  files: number;
  bytes: number;
  truncated: boolean;
}

/** Lifecycle of a background task (duplicate scan, checksum). */
export type TaskState = 'running' | 'done' | 'cancelled' | 'failed';

/** Files with identical content: same size and SHA-256. */
export interface DuplicateGroup {
  sha256: string;
  /** Bytes per copy. */
  size: number;
  files: SearchHit[];
}

/** A duplicate scan as of the call. Phase 1 samples same-size files; phase 2 hashes whole files. */
export interface DuplicateScan {
  state: TaskState;
  phase: number;
  filesDone: number;
  filesTotal: number;
  bytesDone: number;
  bytesTotal: number;
  /** Most space to free first; filled once `state` is done. */
  groups: DuplicateGroup[];
}

/** A checksum job as of the call. Digests are lowercase hex, filled once `state` is done. */
export interface ChecksumJob {
  state: TaskState;
  bytesDone: number;
  bytesTotal: number;
  md5: string;
  sha1: string;
  sha256: string;
  /** POSIX errno when `state` is failed, else 0. */
  error: number;
}

/** Bytes per file category (classified by extension). */
export interface CategoryBytes {
  photos: number;
  videos: number;
  audio: number;
  documents: number;
  apps: number;
  archives: number;
  other: number;
}

/** One direct child of a folder in the storage analyzer, with everything inside it. */
export interface UsageItem {
  name: string;
  isDirectory: boolean;
  /** Recursive for folders. */
  bytes: number;
  files: number;
  categories: CategoryBytes;
}

/** What a folder holds, per direct child (see `folderUsage`). */
export interface FolderUsage {
  /** Largest first; empty folders included. */
  items: UsageItem[];
  bytes: number;
  files: number;
}

/** A folder with everything inside it (see `biggestFolders`). */
export interface FolderSize {
  path: string;
  bytes: number;
  files: number;
}

/** Which files `findFiles` returns. Omitted fields match everything. */
export interface FileQuery {
  /** Only files last modified before this time (ms since the epoch). */
  modifiedBeforeMs?: number;
  /** Only files inside a folder with this name anywhere in storage ("Screenshots", ".thumbnails"); case-insensitive. */
  folderName?: string;
  category?: FileCategory;
  minBytes?: number;
  /** Most hits returned (default 5000); totals still count every match. */
  limit?: number;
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

/** Lifecycle of a queued transfer job. */
export type JobState = 'queued' | 'running' | 'paused' | 'done' | 'cancelled';

/** What a job does, plus the labels the Operations screen and notification show. */
export interface TransferJobSpec {
  items: TransferItem[];
  mode: TransferMode;
  /** "Copy 12 photos". */
  title: string;
  /** "DCIM / Camera". */
  from: string;
  /** "SD card / Backup". */
  to: string;
}

/** A job in the native queue, as of the call. */
export interface TransferJob {
  id: string;
  spec: TransferJobSpec;
  state: JobState;
  bytesDone: number;
  bytesTotal: number;
  itemsDone: number;
  /** Files and links inside the items done so far (a cancel keeps these). */
  filesDone: number;
  /** Files and links inside the items; 0 until the job starts. */
  filesTotal: number;
  /** File being copied right now; empty when idle. */
  currentName: string;
  queuedAtMs: number;
  /** 0 until it starts. */
  startedAtMs: number;
  /** 0 until it finishes. */
  finishedAtMs: number;
  /** Bytes per second while running (pauses excluded). */
  speed: number;
  /** One errno per item once finished (0 = done); empty before. */
  errors: number[];
}

/**
 * A job's progress without its item list (see `listTransferProgress`): cheap enough to read
 * several times a second while a transfer of thousands of files runs.
 */
export interface TransferProgress {
  id: string;
  state: JobState;
  bytesDone: number;
  bytesTotal: number;
  itemsDone: number;
  filesDone: number;
  filesTotal: number;
  currentName: string;
  startedAtMs: number;
  finishedAtMs: number;
  speed: number;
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
   * Newest visible files under `root` from the name index, most recent first (Home's "Recent"
   * row). Empty when no loaded index covers `root`.
   */
  recentFiles(root: string, limit: number): Promise<SearchHit[]>;
  /**
   * Every file of `category` under `root` from the name index, most recent first. Hidden files and
   * app data are included, so the totals match the category scan. Empty when no loaded index
   * covers `root`.
   */
  categoryFiles(root: string, category: FileCategory, limit: number): Promise<CategoryFiles>;
  /**
   * Files of at least `minBytes` under `root` from the name index, largest first (the Large
   * files tool). Pandora's trash is left out. Empty when no loaded index covers `root`.
   */
  largeFiles(root: string, minBytes: number, limit: number): Promise<CategoryFiles>;
  /**
   * Files under `root` matching `query` from the name index, largest first (the Clean tab's
   * groups). Pandora's trash is left out. Empty when no loaded index covers `root`.
   */
  findFiles(root: string, query: FileQuery): Promise<CategoryFiles>;
  /**
   * Sizes under `path` per direct child, folders recursive, from the name index (the storage
   * analyzer). Empty when no loaded index covers `path`.
   */
  folderUsage(path: string): Promise<FolderUsage>;
  /**
   * The folders under `path` where space actually sits, largest first (a folder that's mostly one
   * subfolder gives way to it; no folder is listed with one inside it). Trash left out.
   */
  biggestFolders(path: string, limit: number): Promise<FolderSize[]>;
  /**
   * One walk of `root` that rebuilds the name index (saved to `snapshotFile`) and sums file sizes
   * per category (storage bar, analyzer).
   */
  indexStorage(root: string, snapshotFile: string): Promise<CategoryScan>;
  /**
   * Like `indexStorage`, but folders unchanged since the loaded index (same modification time)
   * keep their entries instead of being read again, so only what changed is walked: a fraction
   * of a second instead of seconds. Files rewritten in place keep their old size until reported
   * through `updateIndex` or a full `indexStorage`. A full walk when no index of `root` is loaded.
   */
  refreshStorage(root: string, snapshotFile: string): Promise<CategoryScan>;
  /**
   * Updates the loaded name index for changes Pandora made (so new names are searchable right
   * away) and saves it to `snapshotFile`. No-op when no index is loaded.
   */
  updateIndex(removed: string[], added: string[], snapshotFile: string): Promise<void>;
  /** Loads a saved index snapshot unless one is already in memory; `entries` is 0 if none. */
  loadIndex(snapshotFile: string): Promise<IndexInfo>;
  /**
   * Starts looking for identical files of at least `minBytes` under `root` (from the name index:
   * same size, then sampled hash, then full SHA-256) on a background thread. Skips Pandora's
   * trash and app-private data. Returns the scan id; poll `getDuplicateScan`.
   */
  startDuplicateScan(root: string, minBytes: number): string;
  /** A scan's progress and, once done, its groups; undefined for unknown ids. */
  getDuplicateScan(scanId: string): DuplicateScan | undefined;
  /** Stops a scan (it ends as cancelled). */
  cancelDuplicateScan(scanId: string): void;
  /** Starts MD5, SHA-1 and SHA-256 of a file in one read on a background thread; returns the job id. */
  startChecksum(path: string): string;
  /** A checksum job's progress and digests; undefined for unknown ids. */
  getChecksum(jobId: string): ChecksumJob | undefined;
  /** Stops a checksum job (it ends as cancelled). */
  cancelChecksum(jobId: string): void;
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
   * Queues a copy or move. Jobs run one at a time on a background thread, in order, and keep
   * running while the app is in the background. Returns the job id.
   */
  enqueueTransfer(spec: TransferJobSpec): string;
  /** Every job (queued, running, paused, finished), newest first. */
  listTransfers(): TransferJob[];
  /** Every job's progress, in `listTransfers` order, without the item lists. */
  listTransferProgress(): TransferProgress[];
  /** One job, or undefined when unknown (removed). */
  getTransfer(jobId: string): TransferJob | undefined;
  /** Pauses the running job (it holds the queue) or a waiting one (it steps aside). */
  pauseTransfer(jobId: string): void;
  resumeTransfer(jobId: string): void;
  /** Stops a job; the interrupted item is cleaned up. */
  cancelTransfer(jobId: string): void;
  /** Forgets a waiting or finished job. */
  removeTransfer(jobId: string): void;
}
