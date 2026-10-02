import type { ArchiveEntry } from 'pandora-core';

import type { FileKind } from '@/lib/files';

/** A row in the archive browser: a stored file, or a folder (stored or implied by paths). */
export interface ArchiveNode {
  /** Path inside the archive ("Summer/RAW"). */
  path: string;
  name: string;
  isDirectory: boolean;
  /** Bytes once extracted (everything inside, for folders). */
  size: number;
  packedSize: number;
  modifiedMs: number;
  /** Items directly inside a folder; 0 for files. */
  children: number;
  kind: FileKind;
}

/** Folder tree of an archive: every folder path → its direct children. */
export type ArchiveTree = Map<string, ArchiveNode[]>;

/** Where the Extract sheet puts files. */
export type ExtractTarget = 'here' | 'newFolder' | 'chosen';

/** Raw entries plus the tree built from them. */
export interface ArchiveListing {
  entries: ArchiveEntry[];
  tree: ArchiveTree;
}
