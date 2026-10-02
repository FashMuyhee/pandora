/**
 * Subfolder listings for the destination picker, cached for a short while and warmed ahead of
 * time. Listing with item counts goes through FUSE folder by folder, which made the picker slow
 * to open the first time.
 */

import { getPandoraCore, type FileEntry } from 'pandora-core';

import { volumeFor } from '@/features/access/utils/volumes';

/** How long a listing stays fresh, in ms. */
const FRESH_MS = 60_000;

const cache = new Map<string, { at: number; list: Promise<FileEntry[]> }>();

function read(folder: string): Promise<FileEntry[]> {
  return getPandoraCore()
    .listDirectory(folder, { includeHidden: false, countChildren: true, sortKey: 'name', foldersFirst: true })
    .then((r) => r.entries.filter((e) => e.kind === 'directory'));
}

/**
 * Subfolders of a folder, A→Z, with item counts: from the cache when fresh.
 *
 * @param folder - Absolute folder path.
 * @param fresh - Skip the cache (after creating a folder in it).
 * @returns The subfolders.
 */
export function subfolders(folder: string, fresh = false): Promise<FileEntry[]> {
  const hit = cache.get(folder);
  if (!fresh && hit && Date.now() - hit.at < FRESH_MS) return hit.list;
  const list = read(folder).catch(() => [] as FileEntry[]);
  cache.set(folder, { at: Date.now(), list });
  return list;
}

/**
 * Lists the picker's starting folders in the background: the volume root and every folder down
 * to `folder` (where the picker opens).
 *
 * @param folder - Folder the items come from.
 */
export function prefetchFolderTree(folder: string): void {
  const volume = volumeFor(folder)?.path;
  if (!volume) return;
  const chain = [volume];
  for (const part of folder.slice(volume.length).split('/').filter(Boolean)) chain.push(`${chain.at(-1)}/${part}`);
  chain.forEach((f) => void subfolders(f));
}
