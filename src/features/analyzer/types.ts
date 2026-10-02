import type { UsageType } from './constants';

/** One block of the analyzer: a folder or file under the current level, or the rest grouped. */
export interface UsageBlock {
  /** Name shown (folder or file name, or "Other"). */
  name: string;
  /** Absolute path; empty for the grouped rest. */
  path: string;
  bytes: number;
  files: number;
  isDirectory: boolean;
  /** Has something inside to drill into. */
  canOpen: boolean;
  type: UsageType;
  /** Items folded into this block (the grouped rest); 0 otherwise. */
  grouped: number;
}

/** A block placed by the treemap, in px within the map. */
export interface PlacedBlock extends UsageBlock {
  x: number;
  y: number;
  w: number;
  h: number;
}
