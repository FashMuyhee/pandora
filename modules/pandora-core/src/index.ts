import { NitroModules } from 'react-native-nitro-modules';

import type { PandoraCore } from './specs/PandoraCore.nitro';

export type {
  EntryKind,
  FileEntry,
  ListOptions,
  ListResult,
  PandoraCore,
  SortKey,
} from './specs/PandoraCore.nitro';

let instance: PandoraCore | undefined;

/** Lazily creates the C++ HybridObject (backed by native-core). */
export function getPandoraCore(): PandoraCore {
  instance ??= NitroModules.createHybridObject<PandoraCore>('PandoraCore');
  return instance;
}
