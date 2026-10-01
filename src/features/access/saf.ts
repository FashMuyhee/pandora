import { Directory, File } from 'expo-file-system';
import type { FileEntry, ListResult } from 'pandora-core';

import type { GrantedFolder } from './useStorageAccess';

const EXTERNAL = 'content://com.android.externalstorage.documents/document/primary%3A';

/** Picker start location for a top-level folder of internal storage (e.g. "Documents"). */
export function initialUriFor(folder: string): string {
  return EXTERNAL + encodeURIComponent(folder);
}

/** Opens the system folder picker; resolves null if the user backs out. */
export async function pickFolder(startAt?: string): Promise<GrantedFolder | null> {
  try {
    const dir = await Directory.pickDirectoryAsync(startAt);
    return { uri: dir.uri, name: dir.name || decodeURIComponent(dir.uri.split('%2F').pop() ?? 'Folder') };
  } catch {
    return null;
  }
}

/** Lists a picker-granted folder with the same shape as the native core's listing. */
export function listSafFolder(uri: string): ListResult {
  try {
    const items = new Directory(uri).list();
    const entries: FileEntry[] = items.map((item) => {
      const isDir = item instanceof Directory;
      const info = isDir ? null : (item as File).info();
      let childCount = -1;
      if (isDir) {
        try {
          childCount = (item as Directory).list().length;
        } catch {
          childCount = -1;
        }
      }
      return {
        name: item.name,
        kind: isDir ? 'directory' : 'file',
        size: info?.size ?? 0,
        modifiedMs: info?.modificationTime ?? 0,
        hidden: item.name.startsWith('.'),
        isSymlink: false,
        childCount,
      };
    });
    return { entries, errorCode: 0, error: '' };
  } catch (e) {
    return { entries: [], errorCode: 13, error: e instanceof Error ? e.message : 'Permission denied' };
  }
}

export function countSafItems(uri: string): number {
  try {
    return new Directory(uri).list().length;
  } catch {
    return -1;
  }
}
