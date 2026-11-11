import { NitroModules } from 'react-native-nitro-modules';

import type { AppManager } from './specs/AppManager.nitro';
import type { Archives } from './specs/Archives.nitro';
import type { Inbox } from './specs/Inbox.nitro';
import type { Vault } from './specs/Vault.nitro';
import type { WifiTransfer } from './specs/WifiTransfer.nitro';
import type { PandoraCore } from './specs/PandoraCore.nitro';
import type { StorageAccess } from './specs/StorageAccess.nitro';

export type { AppManager, InstalledApp } from './specs/AppManager.nitro';
export type { Inbox, IncomingIntent, IncomingItem, IncomingKind } from './specs/Inbox.nitro';
export type { UnlockResult, Vault, VaultItem, VaultStatus } from './specs/Vault.nitro';
export type {
  ArchiveEntry,
  ArchiveFormat,
  ArchiveInfo,
  Archives,
  ArchiveStatus,
  ArchiveTask,
  CompressSpec,
  ConflictPolicy,
  ExtractSpec,
} from './specs/Archives.nitro';
export type {
  CategoryBytes,
  CategoryFiles,
  FileQuery,
  FolderSize,
  FolderUsage,
  UsageItem,
  ChecksumJob,
  DuplicateGroup,
  DuplicateScan,
  CategoryScan,
  CategoryTotal,
  EntryKind,
  FileCategory,
  FileEntry,
  IndexInfo,
  ListOptions,
  ListResult,
  PandoraCore,
  SearchHit,
  SearchOptions,
  SearchResult,
  SortKey,
  TaskState,
  JobState,
  TransferItem,
  TransferJob,
  TransferProgress,
  TransferJobSpec,
  TransferMode,
  TrashMove,
  TrashRecord,
  TrashRestore,
} from './specs/PandoraCore.nitro';
export type {
  ApkInfo,
  ApkInstallResult,
  ApkPermission,
  AudioFileInfo,
  PdfDocumentInfo,
  PdfSearchHit,
  PdfSearchResult,
  CacheUsage,
  StorageAccess,
  StorageVolumeInfo,
} from './specs/StorageAccess.nitro';

let instance: PandoraCore | undefined;

/** Lazily creates the C++ HybridObject (backed by native-core). */
export function getPandoraCore(): PandoraCore {
  instance ??= NitroModules.createHybridObject<PandoraCore>('PandoraCore');
  return instance;
}

let storage: StorageAccess | undefined;

/** Kotlin HybridObject for the All files access permission and mounted volumes. */
export function getStorageAccess(): StorageAccess {
  storage ??= NitroModules.createHybridObject<StorageAccess>('StorageAccess');
  return storage;
}

let archives: Archives | undefined;

/** Kotlin HybridObject that lists, extracts and creates archives. */
export function getArchives(): Archives {
  archives ??= NitroModules.createHybridObject<Archives>('Archives');
  return archives;
}

let apps: AppManager | undefined;

/** Kotlin HybridObject for installed apps (App manager). */
export function getAppManager(): AppManager {
  apps ??= NitroModules.createHybridObject<AppManager>('AppManager');
  return apps;
}

let inbox: Inbox | undefined;

/** Kotlin HybridObject for files other apps share with Pandora or open in it. */
export function getInbox(): Inbox {
  inbox ??= NitroModules.createHybridObject<Inbox>('Inbox');
  return inbox;
}

let vault: Vault | undefined;

/** Kotlin HybridObject for the encrypted vault. */
export function getVault(): Vault {
  vault ??= NitroModules.createHybridObject<Vault>('Vault');
  return vault;
}

export type { WifiClient, WifiLogItem, WifiTransfer, WifiTransferStatus } from './specs/WifiTransfer.nitro';

let wifi: WifiTransfer | undefined;

/** Wi-Fi transfer: a small web server for browsers on the same network (Android). */
export function getWifiTransfer(): WifiTransfer {
  wifi ??= NitroModules.createHybridObject<WifiTransfer>('WifiTransfer');
  return wifi;
}
