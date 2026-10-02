import { NitroModules } from 'react-native-nitro-modules';

import type { PandoraCore } from './specs/PandoraCore.nitro';
import type { StorageAccess } from './specs/StorageAccess.nitro';

export type {
  CategoryFiles,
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
  TransferJobSpec,
  TransferMode,
  TrashMove,
  TrashRecord,
  TrashRestore,
} from './specs/PandoraCore.nitro';
export type {
  ApkInfo,
  ApkPermission,
  AudioFileInfo,
  PdfDocumentInfo,
  PdfSearchHit,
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
