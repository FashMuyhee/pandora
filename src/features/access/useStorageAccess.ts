import { getStorageAccess, type StorageVolumeInfo } from 'pandora-core';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { keys, usePersisted } from '@/lib/store';

/** A folder granted through the system picker (SAF fallback). */
export interface GrantedFolder {
  uri: string;
  name: string;
}

export type AccessMode = 'all' | 'folders' | 'none';

function check(): boolean {
  try {
    return getStorageAccess().hasAllFilesAccess();
  } catch {
    return false;
  }
}

/**
 * All files access (MANAGE_EXTERNAL_STORAGE) state, re-checked whenever the app returns to the
 * foreground (the user grants it on a system settings page), plus SAF-granted folders.
 */
export function useStorageAccess() {
  const [allFiles, setAllFiles] = useState(check);
  const [folders, setFolders] = usePersisted<GrantedFolder[]>(keys.grantedFolders, []);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setAllFiles(check());
    });
    return () => sub.remove();
  }, []);

  const requestAllFiles = useCallback(() => {
    getStorageAccess().openAllFilesAccessSettings();
  }, []);

  const mode: AccessMode = allFiles ? 'all' : folders.length > 0 ? 'folders' : 'none';
  return { allFiles, mode, folders, setFolders, requestAllFiles, refresh: () => setAllFiles(check()) };
}

export function getVolumes(): StorageVolumeInfo[] {
  try {
    return getStorageAccess().getVolumes();
  } catch {
    return [];
  }
}

/** Primary (internal) storage root, e.g. /storage/emulated/0. */
export function primaryRoot(): string {
  return getVolumes().find((v) => v.isPrimary)?.path ?? '/storage/emulated/0';
}

/** "Internal" / "SD card" for the first breadcrumb of a path. */
export function volumeFor(path: string): StorageVolumeInfo | undefined {
  return getVolumes()
    .filter((v) => path === v.path || path.startsWith(v.path + '/'))
    .sort((a, b) => b.path.length - a.path.length)[0];
}

export function volumeShortName(v: StorageVolumeInfo | undefined): string {
  if (!v) return 'Storage';
  if (v.isPrimary) return 'Internal';
  return v.isRemovable ? 'SD card' : v.label;
}
