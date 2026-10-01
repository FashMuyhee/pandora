import type { CategoryScan } from 'pandora-core';

import type { Segment, SegmentColors } from '../types';

/**
 * Storage bar segments in design order. "Other" absorbs archives, system and app data, and
 * anything outside shared storage the scan can't see.
 *
 * @param scan - Category totals, or null before the first scan.
 * @param used - Total used bytes on the volume (StatFs).
 * @param colors - Colour per category.
 * @returns Non-empty segments; a single grey "Used" segment when there is no scan yet.
 */
export function buildSegments(scan: CategoryScan | null, used: number, colors: SegmentColors): Segment[] {
  if (!scan) return [{ key: 'used', label: 'Used', bytes: used, color: colors.other }];
  const known = scan.photos.bytes + scan.videos.bytes + scan.apps.bytes + scan.documents.bytes + scan.audio.bytes;
  const segments: Segment[] = [
    { key: 'photos', label: 'Photos', bytes: scan.photos.bytes, color: colors.photos },
    { key: 'videos', label: 'Videos', bytes: scan.videos.bytes, color: colors.videos },
    { key: 'apps', label: 'APKs', bytes: scan.apps.bytes, color: colors.apps },
    { key: 'documents', label: 'Documents', bytes: scan.documents.bytes, color: colors.documents },
    { key: 'audio', label: 'Audio', bytes: scan.audio.bytes, color: colors.audio },
    { key: 'other', label: 'Other', bytes: Math.max(used - known, 0), color: colors.other },
  ];
  return segments.filter((s) => s.bytes > 0);
}
