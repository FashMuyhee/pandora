import { getStorageAccess } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { keys, usePersisted } from '@/lib/store';

import type { AccessMode, GrantedFolder } from '../types';
import { pickFolder } from '../utils/saf';

/** True when All files access (MANAGE_EXTERNAL_STORAGE) is granted; false if the check fails. */
function hasAllFilesAccess(): boolean {
  try {
    return getStorageAccess().hasAllFilesAccess();
  } catch {
    return false;
  }
}

/**
 * Storage permission state: All files access, re-checked whenever the app returns to the
 * foreground (the user grants it on a system settings page), plus picker-granted folders.
 *
 * @returns
 * - `allFiles` / `mode`: what Pandora can see.
 * - `folders`: picker-granted folders, persisted.
 * - `requestAllFiles()`: opens the system settings page.
 * - `addFolder(f)` / `removeFolder(uri)`: edit the granted list (deduped by URI).
 * - `pickAndAddFolder(startAt?)`: opens the picker and adds the result; resolves to it or null.
 * - `refresh()`: re-check All files access now.
 */
export function useStorageAccess() {
  const [allFiles, setAllFiles] = useState(hasAllFilesAccess);
  const [folders, setFolders] = usePersisted<GrantedFolder[]>(keys.grantedFolders, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setAllFiles(hasAllFilesAccess());
    });
    return () => sub.remove();
  }, []);

  const requestAllFiles = useCallback(() => getStorageAccess().openAllFilesAccessSettings(), []);
  const refresh = useCallback(() => setAllFiles(hasAllFilesAccess()), []);

  const addFolder = useCallback(
    (folder: GrantedFolder) => setFolders((prev) => (prev.some((f) => f.uri === folder.uri) ? prev : [folder, ...prev])),
    [setFolders],
  );
  const removeFolder = useCallback((uri: string) => setFolders((prev) => prev.filter((f) => f.uri !== uri)), [setFolders]);
  const pickAndAddFolder = useCallback(
    async (startAt?: string) => {
      const picked = await pickFolder(startAt);
      if (picked) addFolder(picked);
      return picked;
    },
    [addFolder],
  );

  const mode: AccessMode = allFiles ? 'all' : folders.length > 0 ? 'folders' : 'none';
  return { allFiles, mode, folders, requestAllFiles, addFolder, removeFolder, pickAndAddFolder, refresh };
}
