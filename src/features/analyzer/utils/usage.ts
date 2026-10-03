/** Turns a folder's usage into analyzer blocks and legend rows. Pure, no React. */

import type { CategoryBytes, FolderUsage } from 'pandora-core';

import { joinPath } from '@/lib/files';

import { MAX_BLOCKS, USAGE_LABELS, type UsageType } from '../constants';
import type { UsageBlock } from '../types';

const CATEGORY_TYPES: [keyof CategoryBytes, UsageType][] = [
  ['photos', 'photos'],
  ['videos', 'videos'],
  ['apps', 'apps'],
  ['documents', 'documents'],
  ['audio', 'audio'],
  ['archives', 'archives'],
  ['other', 'other'],
];

/**
 * The type a block is coloured by: what most of its bytes are, or "App data" for Android/.
 *
 * @param categories - Bytes per category.
 * @param isAppData - The item is the storage root's Android folder.
 * @returns The dominant type.
 */
export function dominantType(categories: CategoryBytes, isAppData: boolean): UsageType {
  if (isAppData) return 'data';
  let best: UsageType = 'other';
  let most = 0;
  for (const [key, type] of CATEGORY_TYPES) {
    if (categories[key] > most) {
      most = categories[key];
      best = type;
    }
  }
  return best;
}

/**
 * Blocks for one level: the largest items, the rest grouped into "Other".
 *
 * @param usage - The folder's usage from the index.
 * @param path - Absolute path of the folder.
 * @param root - Storage root (its Android folder is "App data").
 * @returns Blocks, largest first, without empty items.
 */
export function toBlocks(usage: FolderUsage, path: string, root: string): UsageBlock[] {
  const items = usage.items.filter((i) => i.bytes > 0);
  const shown = items.length > MAX_BLOCKS ? items.slice(0, MAX_BLOCKS - 1) : items;
  const blocks: UsageBlock[] = shown.map((i) => {
    const full = joinPath(path, i.name);
    return {
      name: i.name,
      path: full,
      bytes: i.bytes,
      files: i.files,
      isDirectory: i.isDirectory,
      canOpen: i.isDirectory && i.files > 0,
      type: dominantType(i.categories, path === root && i.name === 'Android'),
      grouped: 0,
    };
  });
  const rest = items.slice(shown.length);
  if (rest.length > 0) {
    blocks.push({
      name: 'Other',
      path: '',
      bytes: rest.reduce((n, i) => n + i.bytes, 0),
      files: rest.reduce((n, i) => n + i.files, 0),
      isDirectory: false,
      canOpen: false,
      type: 'other',
      grouped: rest.length,
    });
  }
  return blocks;
}

/**
 * Legend rows: bytes per type across the level's blocks, largest first.
 *
 * @param usage - The folder's usage.
 * @param path - Absolute path of the folder.
 * @param root - Storage root.
 * @returns Type, label and bytes for every type with bytes.
 */
export function legendRows(usage: FolderUsage, path: string, root: string): { type: UsageType; label: string; bytes: number }[] {
  const totals = new Map<UsageType, number>();
  for (const i of usage.items) {
    if (path === root && i.name === 'Android') {
      totals.set('data', (totals.get('data') ?? 0) + i.bytes);
      continue;
    }
    for (const [key, type] of CATEGORY_TYPES) totals.set(type, (totals.get(type) ?? 0) + i.categories[key]);
  }
  return [...totals]
    .filter(([, bytes]) => bytes > 0)
    .sort((a, b) => b[1] - a[1])
    .map(([type, bytes]) => ({ type, label: USAGE_LABELS[type], bytes }));
}

/**
 * Whether two blocks are the same item (by path, or name for the grouped "Other").
 *
 * @param a - A block, or null.
 * @param b - Another block.
 * @returns True when they match.
 */
export function sameBlock(a: UsageBlock | null, b: UsageBlock): boolean {
  return !!a && (a.path || a.name) === (b.path || b.name);
}

/**
 * Start and end angles of each block around a donut (radians, 0 at the top, clockwise).
 *
 * @param blocks - Blocks in drawing order.
 * @param total - Bytes of the whole level.
 * @returns One arc per block.
 */
export function donutArcs(blocks: UsageBlock[], total: number): { block: UsageBlock; a0: number; a1: number }[] {
  const out: { block: UsageBlock; a0: number; a1: number }[] = [];
  let at = 0;
  for (const block of blocks) {
    const sweep = total > 0 ? (block.bytes / total) * Math.PI * 2 : 0;
    out.push({ block, a0: at, a1: at + sweep });
    at += sweep;
  }
  return out;
}

/** An outer-ring segment: a child of a block on the inner ring. */
export interface ChildArc {
  block: UsageBlock;
  a0: number;
  a1: number;
}

/**
 * Places a folder's children around the angle its own segment spans, so the outer ring lines up
 * with the inner one.
 *
 * @param children - The folder's blocks.
 * @param parentBytes - The folder's size.
 * @param a0 - Start of the parent's segment (radians).
 * @param a1 - End of the parent's segment.
 * @returns One arc per child, inside [a0, a1].
 */
export function childArcs(children: UsageBlock[], parentBytes: number, a0: number, a1: number): ChildArc[] {
  const out: ChildArc[] = [];
  let at = a0;
  for (const block of children) {
    const sweep = parentBytes > 0 ? (block.bytes / parentBytes) * (a1 - a0) : 0;
    out.push({ block, a0: at, a1: at + sweep });
    at += sweep;
  }
  return out;
}
