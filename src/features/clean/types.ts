import type { CategoryFiles } from 'pandora-core';

import type { CleanGroupKey, CleanKey } from './constants';

/** Files each group found (null while it loads). */
export type CleanGroups = Record<CleanGroupKey, CategoryFiles | null>;

/** Paths and bytes one group would clean. */
export interface CleanPart {
  key: CleanKey;
  paths: string[];
  bytes: number;
}
