/** Opening and sharing files: in Pandora's own viewer when it has one, otherwise in another app. */

import { getStorageAccess } from 'pandora-core';

import { isBrowsableArchive } from '@/features/archives/utils/archiveTree';
import { holdLocks } from '@/features/security/services/lockHold';
import { basename } from '@/lib/files';
import { openArchive, openViewer } from '@/lib/navigation';

import { viewerKindOf } from '../utils/viewerKind';

/**
 * Shows the system "Open with" chooser for a file.
 *
 * @param path - Absolute file path on shared storage.
 * @returns False when the chooser couldn't be shown (file gone, path not shareable).
 */
export function openWithOtherApp(path: string): boolean {
  try {
    // Going to the other app shouldn't lock Pandora or the vault behind the user's back.
    holdLocks();
    return getStorageAccess().openWith(path);
  } catch {
    return false;
  }
}

/**
 * Shows the system share sheet for a file.
 *
 * @param path - Absolute file path on shared storage.
 * @returns False when the sheet couldn't be shown (file gone, path not shareable).
 */
export function shareWithOtherApp(path: string): boolean {
  try {
    holdLocks();
    return getStorageAccess().shareFile(path);
  } catch {
    return false;
  }
}

/**
 * Shows the system share sheet for several files at once.
 *
 * @param paths - Absolute file paths on shared storage (folders can't be shared).
 * @returns False when nothing could be shared.
 */
export function shareManyWithOtherApps(paths: string[]): boolean {
  try {
    holdLocks();
    return getStorageAccess().shareFiles(paths);
  } catch {
    return false;
  }
}

/**
 * Opens a file the way a tap should: in Pandora's own viewer when it has one (pictures, video,
 * audio, PDF, text, APK), archives like a folder, otherwise through the "Open with" chooser.
 *
 * @param path - Absolute file path.
 * @param options - `external`: opened for another app ("Open with"); closing returns there.
 * @returns False when nothing could open it.
 */
export function openFile(path: string, options: { external?: boolean } = {}): boolean {
  const name = basename(path);
  if (viewerKindOf(name)) {
    openViewer(path, options.external);
    return true;
  }
  if (isBrowsableArchive(name)) {
    openArchive(path, options.external);
    return true;
  }
  return openWithOtherApp(path);
}
