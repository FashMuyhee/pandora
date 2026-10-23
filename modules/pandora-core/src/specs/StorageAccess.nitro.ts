import type { HybridObject } from 'react-native-nitro-modules';

import type { ListResult } from './PandoraCore.nitro';

/** Size of a cache. */
export interface CacheUsage {
  bytes: number;
  files: number;
}

export interface StorageVolumeInfo {
  /** Mount path, e.g. /storage/emulated/0 or /storage/1A2B-3C4D. */
  path: string;
  label: string;
  isPrimary: boolean;
  isRemovable: boolean;
  totalBytes: number;
  freeBytes: number;
}

/** Page count and page sizes (PDF points) of a PDF. */
export interface PdfDocumentInfo {
  pageCount: number;
  pageWidths: number[];
  pageHeights: number[];
  /** Text search works (Android 15+). */
  searchable: boolean;
  /** Empty when the document opened; otherwise why it didn't (e.g. "password"). */
  error: string;
}

/** One page of a PDF where a search matched, with where each match sits on it. */
export interface PdfSearchHit {
  /** 0-based page index. */
  page: number;
  /** Matches on the page. */
  count: number;
  /**
   * Match boxes as flat [x, y, width, height] groups, each a fraction (0..1) of the page's width
   * or height from its top-left corner, in match order. A match that wraps lines has several.
   */
  rects: number[];
  /** Boxes per match, in order (length `count`), to split `rects` into matches. */
  rectCounts: number[];
}

/** Outcome of a PDF text search. */
export interface PdfSearchResult {
  /** Pages with matches, in page order (empty when cancelled). */
  hits: PdfSearchHit[];
  /** Some page has a text layer; false for scanned (image-only) PDFs, where nothing can match. */
  hasText: boolean;
}

/** Tags and stream details of an audio file. */
export interface AudioFileInfo {
  /** Empty when the file has no title tag. */
  title: string;
  artist: string;
  album: string;
  durationMs: number;
  mimeType: string;
  /** Bits per second; 0 when unknown. */
  bitrate: number;
  /** Hz; 0 when unknown. */
  sampleRate: number;
  /** Bits per sample; 0 when unknown (lossy formats). */
  bitsPerSample: number;
  /** JPEG of the embedded cover in the app cache; empty when there is none. */
  artPath: string;
}

/** A permission an APK asks for. */
export interface ApkPermission {
  /** e.g. "android.permission.CAMERA". */
  name: string;
  /** Short system label ("take pictures and videos"); empty when unknown. */
  label: string;
  /** Runtime ("dangerous") or special-access permission. */
  sensitive: boolean;
}

/** What an APK file contains, read without installing it. */
export interface ApkInfo {
  label: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  minSdk: number;
  targetSdk: number;
  /** Native code ABIs ("arm64-v8a"); empty for pure Java/Kotlin apps. */
  abis: string[];
  /** PNG of the app icon in the app cache; empty when it couldn't be drawn. */
  iconPath: string;
  permissions: ApkPermission[];
  /** SHA-256 of the signing certificate, lowercase hex; empty when unsigned. */
  certSha256: string;
  /** Certificate subject, e.g. "CN=Chris". */
  certSubject: string;
  /** Version of the same package already installed; empty when it isn't. */
  installedVersion: string;
  /** Installed copy is signed by the same certificate (an update would succeed). */
  sameSigner: boolean;
  /** Empty when the APK could be read. */
  error: string;
}

/**
 * Outcome of handing an APK to the installer: started; Pandora first needs "Install unknown apps"
 * (Settings was opened for it); or no installer could be started.
 */
export type ApkInstallResult = 'started' | 'needsPermission' | 'failed';

/** Android storage permission + volumes (Kotlin). */
export interface StorageAccess extends HybridObject<{ android: 'kotlin' }> {
  /** MANAGE_EXTERNAL_STORAGE granted (Android 11+), or legacy storage on older releases. */
  hasAllFilesAccess(): boolean;
  /** Opens the system "All files access" page for Pandora. */
  openAllFilesAccessSettings(): void;
  /** Mounted volumes: internal storage first, then SD cards / USB. */
  getVolumes(): StorageVolumeInfo[];
  /**
   * Lists a folder granted through the system picker (SAF tree URI) with one ContentResolver
   * query on a background thread. Unsorted; errorCode 13 when the grant was revoked.
   */
  listTree(uri: string, countChildren: boolean): Promise<ListResult>;
  /** Direct children of a picker-granted folder, or -1 if it can't be read. */
  countTree(uri: string): Promise<number>;
  /**
   * A JPEG preview (longest side about `maxSize` px) of the video at `path`, cached in the app's
   * cache folder; resolves with the JPEG's path, or '' when no frame can be read. Uses the media
   * library's thumbnail when it has one, otherwise the first frame. Newest requests run first.
   */
  videoThumbnail(path: string, maxSize: number): Promise<string>;
  /**
   * Asks the media scanner to re-check paths (fire and forget): removed files drop out of the
   * gallery, restored ones come back.
   */
  scanPaths(paths: string[]): void;
  /**
   * Starts (or wakes) the foreground service that keeps queued copies and moves running in the
   * background and shows their progress notification. It stops itself when the queue is idle.
   */
  startTransferService(): void;
  /**
   * MediaStore's change counter for internal storage. It goes up whenever a file there is added,
   * removed or changed, by any app, so comparing it says whether a rescan is needed. -1 before
   * Android 11, where it isn't available.
   */
  mediaGeneration(): number;
  /**
   * Paths of files on internal storage that MediaStore saw added or changed after `generation`
   * (a value from `mediaGeneration`), newest first, at most 500. Lets a single new download reach
   * the search index without walking all storage. Empty before Android 11 or when unreadable.
   */
  mediaChangedSince(generation: number): Promise<string[]>;
  /**
   * Shows the system "Open with" chooser for the file at `path` (type from its extension), handing
   * apps a read-only content:// URI. False when the file is missing or
   * outside shared storage.
   */
  openWith(path: string): boolean;
  /**
   * Shows the system share sheet for the file at `path` (read-only content:// URI, type from its
   * extension). False when the file is missing or outside shared storage.
   */
  shareFile(path: string): boolean;
  /** Share sheet for several files at once (ACTION_SEND_MULTIPLE). False when none can be shared. */
  shareFiles(paths: string[]): boolean;
  /** Bytes and file count of Pandora's preview caches (video frames, app icons, PDF pages, album art). */
  thumbnailCache(): Promise<CacheUsage>;
  /** Deletes the preview caches (they rebuild while browsing); resolves with the bytes freed. */
  clearThumbnailCache(): Promise<number>;
  /**
   * Writes Pandora's own recent log lines (this process only) to a text file at `path`.
   * Resolves with the bytes written, or -1 on failure.
   */
  exportLogs(path: string): Promise<number>;
  /**
   * Creates or replaces a UTF-8 text file (parent folders are made). For new files on shared
   * storage, which expo-file-system refuses to create. Resolves false on failure.
   */
  writeTextFile(path: string, text: string): Promise<boolean>;
  /**
   * When each file first appeared on this phone (MediaStore DATE_ADDED, ms), in the order of
   * `paths`; 0 when the media library doesn't know the file (folders, files it skips). Android
   * keeps no creation time for shared storage, so this stands in for "date created".
   */
  addedDates(paths: string[]): Promise<number[]>;
  /**
   * Calls `listener` (on any thread) whenever a volume is mounted, unmounted or removed, e.g. a
   * USB drive plugged in over OTG. Replaces the previous listener.
   */
  setVolumeListener(listener: () => void): void;
  /**
   * Calls `listener` (on any thread) when files on shared storage were added, removed or changed
   * by any app (a WhatsApp download, a photo, a browser download), once things settle (~1 s
   * after the last change). Backed by a MediaStore observer. Replaces the previous listener.
   */
  setMediaListener(listener: () => void): void;
  /**
   * Opens the system Storage settings, where removable drives can be ejected (apps can't unmount
   * volumes themselves).
   */
  openStorageSettings(): void;
  /** Opens a PDF and reads its page sizes (off the JS thread). */
  pdfInfo(path: string): Promise<PdfDocumentInfo>;
  /**
   * Renders one page `width` px wide to a JPEG in the app cache (reused while the PDF is unchanged).
   * Resolves with the JPEG's path, or '' when the page can't be drawn.
   */
  renderPdfPage(path: string, page: number, width: number): Promise<string>;
  /**
   * Pages containing `query` (case-insensitive). Empty before Android 15. Starting a search
   * cancels the one still running (it resolves with no hits).
   */
  searchPdf(path: string, query: string): Promise<PdfSearchResult>;
  /** Stops the PDF search in progress, so page renders don't wait behind it. */
  cancelPdfSearch(): void;
  /** Tags, stream details and cover art of an audio file. */
  audioInfo(path: string): Promise<AudioFileInfo>;
  /** Reads an APK's manifest, icon, permissions and signature without installing it. */
  apkInfo(path: string): Promise<ApkInfo>;
  /**
   * PNG of an APK's app icon in the app cache (reused while the APK is unchanged), for list
   * thumbnails. Resolves with '' when the APK can't be read.
   */
  apkIcon(path: string): Promise<string>;
  /**
   * Starts the system package installer for an APK (never Pandora itself, which also handles APKs).
   * Without the "Install unknown apps" permission it opens that Settings page instead.
   */
  installApk(path: string): ApkInstallResult;
  /** Opens an installed app. False when it has no launcher screen. */
  launchApp(packageName: string): boolean;
  /**
   * Unpacks a zip file (APKs are zips) into a new folder named `folderName` inside `parent`;
   * " (2)", " (3)"… is added when that name is taken. Entries that would land outside the folder
   * are skipped. Resolves with the new folder's path, or '' when nothing could be extracted (a
   * partial folder is removed).
   */
  extractZip(path: string, parent: string, folderName: string): Promise<string>;
}
