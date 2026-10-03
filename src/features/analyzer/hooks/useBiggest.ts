import { getPandoraCore, type FolderSize, type SearchHit } from 'pandora-core';
import { useEffect, useState } from 'react';

/** Folders and files listed in each section. */
const FOLDERS = 8;
const FILES = 6;

/**
 * The folders where space sits and the biggest files, from the name index.
 *
 * @param root - Storage root.
 * @param ready - The index is loaded.
 * @param scannedAt - Last scan time; a new scan reloads the lists.
 * @returns `folders` and `files` (null while loading).
 */
export function useBiggest(root: string, ready: boolean, scannedAt: number | null) {
  const [folders, setFolders] = useState<FolderSize[] | null>(null);
  const [files, setFiles] = useState<SearchHit[] | null>(null);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    const core = getPandoraCore();
    void core
      .biggestFolders(root, FOLDERS)
      .then((f) => alive && setFolders(f))
      .catch(() => alive && setFolders([]));
    void core
      .largeFiles(root, 0, FILES)
      .then((r) => alive && setFiles(r.hits))
      .catch(() => alive && setFiles([]));
    return () => {
      alive = false;
    };
  }, [root, ready, scannedAt]);

  return { folders, files };
}
