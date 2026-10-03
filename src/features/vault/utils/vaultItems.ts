/** Grouping and summaries of vault items. Pure functions. */

import type { VaultItem } from 'pandora-core';

import { isDocumentKind, kindOf, type FileKind } from '@/lib/files';

import type { VaultFilter } from '../constants';

/**
 * File kind of a vault item, from its original name.
 *
 * @param item - Vault item.
 * @returns Its `FileKind`.
 */
export function vaultKind(item: VaultItem): FileKind {
  return kindOf({ name: item.name, kind: 'file' });
}

/**
 * Whether an item belongs under a filter chip.
 *
 * @param item - Vault item.
 * @param filter - Chip.
 * @returns True when it shows under that chip.
 */
export function matchesFilter(item: VaultItem, filter: VaultFilter): boolean {
  const kind = vaultKind(item);
  if (filter === 'photos') return kind === 'image';
  if (filter === 'videos') return kind === 'video';
  if (filter === 'docs') return isDocumentKind(kind);
  return true;
}

/**
 * How many items each chip holds.
 *
 * @param items - All vault items.
 * @returns Count per filter.
 */
export function filterCounts(items: VaultItem[]): Record<VaultFilter, number> {
  const counts: Record<VaultFilter, number> = { all: items.length, photos: 0, videos: 0, docs: 0 };
  for (const item of items) {
    const kind = vaultKind(item);
    if (kind === 'image') counts.photos++;
    else if (kind === 'video') counts.videos++;
    else if (isDocumentKind(kind)) counts.docs++;
  }
  return counts;
}

/**
 * Total size of some items.
 *
 * @param items - Vault items.
 * @returns Bytes.
 */
export function totalBytes(items: VaultItem[]): number {
  return items.reduce((n, i) => n + i.size, 0);
}
