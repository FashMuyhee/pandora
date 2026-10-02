import type { CategoryFiles } from 'pandora-core';

import { formatBytes, formatCount, plural } from '@/lib/format';

/**
 * Subtitle under a category title: "2,575 videos · 23.9 GB", or "70 of 2,575 videos · 4.6 GB"
 * when filters narrow it, noting when only the newest files were listed.
 *
 * @param noun - Singular noun ("video").
 * @param suffix - Appended to the count, e.g. " over 100 MB".
 * @param listing - Core result, or null while loading.
 * @param shown - Files and bytes left after filters.
 * @returns The subtitle text.
 */
export function categorySummary(noun: string, listing: CategoryFiles | null, shown: { files: number; bytes: number }, suffix = ''): string {
  if (!listing) return 'Loading…';
  const all = shown.files === listing.files;
  const count = all ? plural(listing.files, noun) : `${formatCount(shown.files)} of ${plural(listing.files, noun)}`;
  const base = `${count}${suffix} · ${formatBytes(all ? listing.bytes : shown.bytes)}`;
  return listing.truncated ? `${base} · newest ${formatCount(listing.hits.length)} listed` : base;
}
