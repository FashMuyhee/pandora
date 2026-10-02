import type { SearchHit } from 'pandora-core';

import type { DUPLICATE_KINDS } from './constants';

/** What a duplicate group holds (for the type chips). */
export type DuplicateKind = (typeof DUPLICATE_KINDS)[number];

/** One copy in a group. */
export interface DuplicateCopy {
  hit: SearchHit;
  path: string;
}

/** A group of identical files, ready to review. */
export interface ReviewGroup {
  sha256: string;
  /** Bytes per copy. */
  size: number;
  copies: DuplicateCopy[];
  /** Name to show (one with an extension when any copy has one). */
  name: string;
  kind: DuplicateKind;
  /** Path of the copy suggested to keep. */
  best: string;
}

/** Per group: the path to keep, or "all" to leave the group alone. */
export type KeepChoice = string | 'all';
