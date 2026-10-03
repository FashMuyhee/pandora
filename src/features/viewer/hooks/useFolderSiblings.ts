import { getPandoraCore, type FileEntry } from 'pandora-core';
import { useEffect, useState } from 'react';

import { isDescending, loadViewOptions, nativeSort } from '@/features/browse/utils/viewOptions';
import { basename, dirname, kindOf, type FileKind } from '@/lib/files';

/** Files of one kind next to the opened one. */
export interface FolderSiblings {
  /** Folder holding them. */
  folder: string;
  /** Files of the kind in the folder's own sort order (just the opened one until the listing lands). */
  items: FileEntry[];
  /** Index of the opened file in `items`. */
  start: number;
}

/** Stand-in entry for the opened file while its folder is listed. */
function placeholder(path: string): FileEntry {
  return { name: basename(path), kind: 'file', size: 0, modifiedMs: 0, hidden: false, isSymlink: false, childCount: -1 };
}

/**
 * Lists the files of one kind next to `path`, sorted the way the folder is shown in Files, so
 * swiping pictures or playing a folder of songs follows what the user tapped from.
 *
 * @param path - Absolute path of the opened file.
 * @param kind - Kind to collect ("image", "audio").
 * @returns Folder, files and the opened file's index (see `FolderSiblings`).
 */
export function useFolderSiblings(path: string, kind: FileKind): FolderSiblings {
  const folder = dirname(path);
  const [state, setState] = useState<FolderSiblings>(() => ({ folder, items: [placeholder(path)], start: 0 }));

  useEffect(() => {
    let live = true;
    const { options } = loadViewOptions(folder);
    getPandoraCore()
      .listDirectory(folder, { includeHidden: options.showHidden, sortKey: nativeSort(options.sort), descending: isDescending(options.sort, options.order) })
      .then(({ entries }) => {
        const items = entries.filter((e) => kindOf(e) === kind);
        const name = basename(path);
        const start = items.findIndex((e) => e.name === name);
        if (live && start >= 0) setState({ folder, items, start });
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [folder, path, kind]);

  return state;
}
