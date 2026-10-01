import { Directory } from 'expo-file-system';
import { getStorageAccess, type ListResult } from 'pandora-core';
import { useEffect, useState } from 'react';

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

/**
 * Lists a picker-granted folder with the same shape as the native core's listing. Runs as one
 * ContentResolver query on a background thread (Kotlin), never on the JS thread.
 */
export function listSafFolder(uri: string): Promise<ListResult> {
  return getStorageAccess().listTree(uri, true);
}

/** Item counts for granted folders ("24 items"), read off the JS thread; -1 when unreadable. */
export function useSafCounts(folders: GrantedFolder[]): Record<string, number> {
  const [counts, setCounts] = useState<Record<string, number>>({});
  // Keyed by the URIs so a re-parsed (but equal) folder list doesn't re-query.
  const uris = folders.map((f) => f.uri).join('\n');
  useEffect(() => {
    if (!uris) return;
    let alive = true;
    const access = getStorageAccess();
    Promise.all(uris.split('\n').map(async (uri) => [uri, await access.countTree(uri)] as const)).then((pairs) => {
      if (alive) setCounts(Object.fromEntries(pairs));
    });
    return () => {
      alive = false;
    };
  }, [uris]);
  return counts;
}
