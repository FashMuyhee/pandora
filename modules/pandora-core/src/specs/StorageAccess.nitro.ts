import type { HybridObject } from 'react-native-nitro-modules';

import type { ListResult } from './PandoraCore.nitro';

export interface StorageVolumeInfo {
  /** Mount path, e.g. /storage/emulated/0 or /storage/1A2B-3C4D. */
  path: string;
  label: string;
  isPrimary: boolean;
  isRemovable: boolean;
  totalBytes: number;
  freeBytes: number;
}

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
}
