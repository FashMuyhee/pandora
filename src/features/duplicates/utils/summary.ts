import type { DuplicateScan } from 'pandora-core';

import { formatCount, plural } from '@/lib/format';

/**
 * Subtitle under "Duplicates": "96 groups · 214 copies · checked with SHA-256", or what the
 * scan is doing.
 *
 * @param scan - Current scan, or null before the first.
 * @param total - Groups and copies left to review.
 * @returns The subtitle.
 */
export function duplicatesSummary(scan: DuplicateScan | null, total: { groups: number; copies: number }): string {
  if (!scan) return 'Identical files';
  if (scan.state === 'running') return 'Scanning…';
  if (scan.state !== 'done') return 'Scan stopped';
  if (total.groups === 0) return 'No duplicates';
  return `${plural(total.groups, 'group')} · ${formatCount(total.copies)} copies · checked with SHA-256`;
}
