/** Unpacking APKs (which are zips) into Download, for APK details' Extract. */

import { getStorageAccess, type ApkInfo } from 'pandora-core';

import { primaryRoot } from '@/features/access/utils/volumes';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { basename, joinPath } from '@/lib/files';

import { apkFolderName } from '../utils/apkLabels';

/** Folder under internal storage that extracted APKs go into. */
const EXTRACT_PARENT = 'Download';

/**
 * Extracts an APK into a new folder under Download (" (2)" added when the name is taken) and
 * reports the new files so search, Home and the gallery see them.
 *
 * @param path - Absolute path of the APK.
 * @param info - The parsed APK, for the folder name.
 * @returns The new folder's absolute path, or null when nothing could be extracted.
 */
export async function extractApk(path: string, info: Pick<ApkInfo, 'label' | 'versionName'>): Promise<string | null> {
  const parent = joinPath(primaryRoot(), EXTRACT_PARENT);
  try {
    const dest = await getStorageAccess().extractZip(path, parent, apkFolderName(info, basename(path)));
    if (!dest) return null;
    notifyFileChanges({ added: [dest] });
    return dest;
  } catch {
    return null;
  }
}
