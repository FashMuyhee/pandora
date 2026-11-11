/** Turns an archive's flat entry list into folders to browse. Pure, no React. */

import type { ArchiveEntry } from 'pandora-core';

import { naturalCompare } from '@/lib/compare';
import { kindOf } from '@/lib/files';

import type { ArchiveNode, ArchiveTree } from '../types';

const parentOf = (path: string) => {
  const slash = path.lastIndexOf('/');
  return slash < 0 ? '' : path.slice(0, slash);
};
const nameOf = (path: string) => path.slice(path.lastIndexOf('/') + 1);

/**
 * Builds the folder tree. Folders that only appear in file paths (many zips store no folder
 * entries) are created, and folder sizes add up everything inside them.
 *
 * @param entries - Entries from `inspect`.
 * @returns Folder path ("" for the top) → its children, folders first then by name.
 */
export function buildArchiveTree(entries: ArchiveEntry[]): ArchiveTree {
  const nodes = new Map<string, ArchiveNode>();
  const folder = (path: string): ArchiveNode => {
    let node = nodes.get(path);
    if (!node) {
      node = { path, name: nameOf(path), isDirectory: true, size: 0, packedSize: 0, modifiedMs: 0, children: 0, kind: 'folder' };
      nodes.set(path, node);
    }
    return node;
  };
  for (const e of entries) {
    if (!e.path) continue;
    if (e.isDirectory) {
      const f = folder(e.path);
      f.modifiedMs = Math.max(f.modifiedMs, e.modifiedMs);
    } else {
      nodes.set(e.path, { path: e.path, name: nameOf(e.path), isDirectory: false, size: e.size, packedSize: e.packedSize, modifiedMs: e.modifiedMs, children: 0, kind: kindOf({ name: nameOf(e.path), kind: 'file' }) });
    }
    // Every ancestor exists as a folder and carries the file's size.
    for (let p = parentOf(e.path); p; p = parentOf(p)) {
      const f = folder(p);
      if (!e.isDirectory) {
        f.size += e.size;
        f.packedSize += e.packedSize;
      }
    }
  }
  const tree: ArchiveTree = new Map([['', []]]);
  for (const node of nodes.values()) {
    const parent = parentOf(node.path);
    if (!tree.has(parent)) tree.set(parent, []);
    tree.get(parent)!.push(node);
    if (parent) folder(parent).children++;
  }
  for (const list of tree.values()) {
    // naturalCompare, not localeCompare: archives can hold tens of thousands of entries.
    list.sort((a, b) => (a.isDirectory === b.isDirectory ? naturalCompare(a.name, b.name) : a.isDirectory ? -1 : 1));
  }
  return tree;
}

/**
 * Totals of the rows in one folder, for the header ("9 items · 612 MB · 574 MB packed").
 *
 * @param nodes - Rows of the folder.
 * @returns Item count and bytes.
 */
export function folderTotals(nodes: ArchiveNode[]): { items: number; size: number; packedSize: number } {
  return nodes.reduce((t, n) => ({ items: t.items + 1, size: t.size + n.size, packedSize: t.packedSize + n.packedSize }), { items: 0, size: 0, packedSize: 0 });
}

/**
 * Archive file name without its archive extension ("photos.tar.gz" → "photos").
 *
 * @param name - File name.
 * @returns The bare name, used for "New folder" extraction.
 */
export function archiveStem(name: string): string {
  return name.replace(/\.(tar\.(gz|bz2|xz)|tgz|tbz2?|txz|zip|7z|tar|gz)$/i, '') || name;
}

/**
 * Whether Pandora can open a file as an archive (zip, 7z, tar and its compressed forms, gz).
 *
 * @param name - File name.
 * @returns True for archives the archive browser reads.
 */
export function isBrowsableArchive(name: string): boolean {
  return /\.(zip|7z|tar|tar\.(gz|bz2|xz)|tgz|tbz2?|txz|gz)$/i.test(name);
}

/**
 * Bytes and file count of the chosen entries (a folder brings everything inside it).
 *
 * @param entries - All entries.
 * @param picked - Chosen entry paths; empty for all.
 * @returns Files and bytes that would be extracted.
 */
export function selectionTotals(entries: ArchiveEntry[], picked: readonly string[]): { files: number; bytes: number } {
  const wanted = (p: string) => picked.length === 0 || picked.some((s) => p === s || p.startsWith(`${s}/`));
  let files = 0;
  let bytes = 0;
  for (const e of entries) {
    if (e.isDirectory || !wanted(e.path)) continue;
    files++;
    bytes += e.size;
  }
  return { files, bytes };
}

/**
 * Top-level names the chosen entries would create (to count clashes at a destination).
 *
 * @param entries - All entries.
 * @param picked - Chosen entry paths; empty for all.
 * @returns Distinct first path segments.
 */
export function topLevelNames(entries: ArchiveEntry[], picked: readonly string[]): string[] {
  const names = new Set<string>();
  const wanted = (p: string) => picked.length === 0 || picked.some((s) => p === s || p.startsWith(`${s}/`));
  for (const e of entries) if (wanted(e.path) && e.path) names.add(e.path.split('/')[0]!);
  return [...names];
}

/**
 * Entry, file and folder counts for the Extract sheet's stat tiles. Folders implied by file
 * paths count too.
 *
 * @param entries - All entries.
 * @param picked - Chosen entry paths; empty for all.
 * @returns The three counts.
 */
export function archiveCounts(entries: ArchiveEntry[], picked: readonly string[] = []): { entries: number; files: number; folders: number } {
  const wanted = (p: string) => picked.length === 0 || picked.some((s) => p === s || p.startsWith(`${s}/`));
  const folders = new Set<string>();
  let files = 0;
  for (const e of entries) {
    if (!wanted(e.path)) continue;
    if (e.isDirectory) folders.add(e.path);
    else files++;
    for (let p = parentOf(e.path); p && wanted(p); p = parentOf(p)) folders.add(p);
  }
  return { entries: files + folders.size, files, folders: folders.size };
}
