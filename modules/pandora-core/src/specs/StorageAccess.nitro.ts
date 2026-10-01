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
}
