import type { HybridObject } from 'react-native-nitro-modules';

import type { TaskState } from './PandoraCore.nitro';

/** Whether an archive could be read, and why not. */
export type ArchiveStatus = 'ok' | 'needsPassword' | 'wrongPassword' | 'unsupported' | 'unreadable';

/** A file or folder stored in an archive. */
export interface ArchiveEntry {
  /** Path inside the archive, "/"-separated, without a trailing slash ("Summer/IMG_4102.jpg"). */
  path: string;
  isDirectory: boolean;
  /** Bytes once extracted. */
  size: number;
  /** Bytes inside the archive; equals `size` when the format doesn't say. */
  packedSize: number;
  /** Milliseconds since the epoch; 0 when unknown. */
  modifiedMs: number;
}

/** What an archive holds (read without extracting). */
export interface ArchiveInfo {
  status: ArchiveStatus;
  /** "zip", "7z", "tar", "tar.gz", "tar.bz2", "tar.xz" or "gz". */
  format: string;
  /** Compression of most entries: "Deflate", "Store", "LZMA2"…; empty when unknown. */
  method: string;
  /** "AES-256", "ZipCrypto" or "" when not encrypted. */
  encryption: string;
  /** File names are encrypted too (7z header encryption): nothing is listed without the password. */
  namesEncrypted: boolean;
  entries: ArchiveEntry[];
  /** Sum of entry sizes once extracted. */
  size: number;
}

/** What to do when an extracted file's name is taken. */
export type ConflictPolicy = 'skip' | 'replace' | 'keepBoth';

/** An extraction job. */
export interface ExtractSpec {
  archive: string;
  /** Empty when the archive isn't encrypted. */
  password: string;
  /** Folder to extract into. */
  parent: string;
  /** When set, a new folder with this name is made inside `parent` (" (2)" added when taken). */
  folderName: string;
  /** Entry paths to extract (a folder brings everything inside it); empty for all. */
  entries: string[];
  policy: ConflictPolicy;
}

/** Archive formats Pandora can create. */
export type ArchiveFormat = 'zip' | '7z' | 'tar.gz';

/** A compression job. */
export interface CompressSpec {
  /** Absolute paths of files and folders to pack (folders recursively). */
  sources: string[];
  /** Absolute path of the archive to create; fails when it exists. */
  destination: string;
  format: ArchiveFormat;
  /** 0 Store, 1 Fast, 2 Normal, 3 Max. */
  level: number;
  /** AES-256 for zip; empty for none. 7z and tar.gz are never encrypted. */
  password: string;
}

/** An extraction or compression job as of the call. */
export interface ArchiveTask {
  state: TaskState;
  entriesDone: number;
  entriesTotal: number;
  bytesDone: number;
  bytesTotal: number;
  /** Entry being written right now. */
  currentName: string;
  /** Extract: the folder files went into. Compress: the archive. Set once done. */
  outputPath: string;
  /** Files left alone because their name was taken (policy "skip"). */
  skipped: number;
  /** When failed: "wrongPassword", "needsPassword", "exists", "space", "unsupported" or "io". */
  error: string;
}

/** Reads, extracts and creates zip, 7z and tar archives (Kotlin: zip4j and Commons Compress). */
export interface Archives extends HybridObject<{ android: 'kotlin' }> {
  /** Lists an archive's entries off the JS thread. Pass '' when there is no password yet. */
  inspect(path: string, password: string): Promise<ArchiveInfo>;
  /** Starts extracting on a background thread; returns the task id. Poll `getTask`. */
  startExtract(spec: ExtractSpec): string;
  /** Starts creating an archive on a background thread; returns the task id. Poll `getTask`. */
  startCompress(spec: CompressSpec): string;
  /** A task's progress; undefined for unknown ids. */
  getTask(taskId: string): ArchiveTask | undefined;
  /** Stops a task: it ends as cancelled and removes what it half wrote. */
  cancelTask(taskId: string): void;
}
