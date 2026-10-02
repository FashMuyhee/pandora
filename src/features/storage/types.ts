import type { CategoryScan } from 'pandora-core';

/** A finished category scan as persisted between launches. */
export interface CachedScan {
  /** When the scan finished (ms). */
  at: number;
  /** Volume root that was scanned. */
  root: string;
  scan: CategoryScan;
  /** MediaStore change counter when the walk started (-1 or missing when unknown). */
  generation?: number;
}

/** One coloured slice of the storage bar. */
export interface Segment {
  key: string;
  label: string;
  bytes: number;
  color: string;
}

/** Colours `buildSegments` needs, usually `theme.colors.category`. */
export interface SegmentColors {
  photos: string;
  videos: string;
  apps: string;
  documents: string;
  audio: string;
  other: string;
}
