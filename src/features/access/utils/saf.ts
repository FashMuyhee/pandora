/** Storage Access Framework (system folder picker) helpers, used without All files access. */

import { Directory } from 'expo-file-system';
import { getStorageAccess, type ListResult } from 'pandora-core';

import type { GrantedFolder } from '../types';

const EXTERNAL = 'content://com.android.externalstorage.documents/document/primary%3A';

/**
 * Picker start location for a top-level folder of internal storage.
 *
 * @param folder - Folder path relative to internal storage, e.g. "Documents" or "Android/data".
 * @returns A document URI the picker can open at.
 */
export function initialUriFor(folder: string): string {
  return EXTERNAL + encodeURIComponent(folder);
}

/**
 * Opens the system folder picker.
 *
 * @param startAt - Optional URI to open the picker at (see `initialUriFor`).
 * @returns The granted folder, or null if the user backs out.
 */
export async function pickFolder(startAt?: string): Promise<GrantedFolder | null> {
  try {
    const dir = await Directory.pickDirectoryAsync(startAt);
    return { uri: dir.uri, name: dir.name || decodeURIComponent(dir.uri.split('%2F').pop() ?? 'Folder') };
  } catch {
    return null;
  }
}

/**
 * Lists a picker-granted folder in the same shape as the native core's listing. Runs as one
 * ContentResolver query on a background thread (Kotlin), never on the JS thread.
 *
 * @param uri - Tree URI of the granted folder.
 * @returns A promise of the listing (entries, errorCode, error).
 */
export function listSafFolder(uri: string): Promise<ListResult> {
  return getStorageAccess().listTree(uri, true);
}
