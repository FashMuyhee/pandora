/** Folder tree helpers for the destination picker. Pure functions, no React. */

import type { FileEntry } from 'pandora-core';

import { joinPath } from '@/lib/files';

import type { Clipboard } from '../types';

/** One visible row of the folder tree. */
export interface TreeRow {
  path: string;
  name: string;
  /** Nesting below the volume root (0 = top level). */
  depth: number;
  /** Items inside (-1 when unknown). */
  count: number;
  /** Shows an expand chevron. */
  expandable: boolean;
  expanded: boolean;
}

/**
 * Flattens the loaded part of a folder tree into visible rows, depth-first.
 *
 * @param root - Volume root whose children are the top level.
 * @param children - Loaded subfolders per folder path.
 * @param expanded - Folders whose children are shown.
 * @returns Rows in display order.
 */
export function flattenTree(root: string, children: ReadonlyMap<string, FileEntry[]>, expanded: ReadonlySet<string>): TreeRow[] {
  const rows: TreeRow[] = [];
  const visit = (folder: string, depth: number) => {
    for (const e of children.get(folder) ?? []) {
      const path = joinPath(folder, e.name);
      const open = expanded.has(path);
      rows.push({ path, name: e.name, depth, count: e.childCount, expandable: e.childCount !== 0, expanded: open });
      if (open) visit(path, depth + 1);
    }
  };
  visit(root, 0);
  return rows;
}

/**
 * Folders from a volume root down to `path` (exclusive of the root, inclusive of `path`'s parent),
 * so the tree can be expanded to reveal it.
 *
 * @param root - Volume root.
 * @param path - Folder to reveal.
 * @returns Ancestor paths, outermost first.
 */
export function ancestorsOf(root: string, path: string): string[] {
  if (!path.startsWith(root + '/')) return [];
  const parts = path.slice(root.length + 1).split('/');
  const out: string[] = [];
  let acc = root;
  for (const part of parts.slice(0, -1)) {
    acc = `${acc}/${part}`;
    out.push(acc);
  }
  return out;
}

/**
 * Why the clipboard can't go into a folder, if it can't.
 *
 * @param clip - What's being copied or moved.
 * @param folder - Candidate destination.
 * @returns A short reason, or null when the destination works.
 */
export function destinationProblem(clip: Clipboard, folder: string): string | null {
  if (clip.mode === 'move' && clip.fromFolder === folder) return 'Already in this folder';
  if (clip.items.some((it) => it.entry.kind === 'directory' && (folder === it.path || folder.startsWith(it.path + '/')))) {
    return 'A folder can’t go inside itself';
  }
  return null;
}
