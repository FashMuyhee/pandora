/** Things done to an installed app: back up its APK, share it, uninstall, open its settings. */

import { getAppManager } from 'pandora-core';

import { primaryRoot } from '@/features/access/utils/volumes';
import { notifyFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';

import { BACKUP_FOLDER } from '../constants';

/**
 * Saves an app's APK (or an .apks bundle of its splits) under Backups/APKs.
 *
 * @param pkg - Package name.
 * @returns The backup's path, or null when it failed.
 */
export async function backupApk(pkg: string): Promise<string | null> {
  try {
    const path = await getAppManager().backupApk(pkg, joinPath(primaryRoot(), BACKUP_FOLDER));
    if (!path) return null;
    notifyFileChanges({ added: [path] });
    return path;
  } catch {
    return null;
  }
}

/**
 * Shows the share sheet for an app's APK.
 *
 * @param pkg - Package name.
 * @returns False when it couldn't be prepared.
 */
export async function shareApk(pkg: string): Promise<boolean> {
  try {
    return await getAppManager().shareApk(pkg);
  } catch {
    return false;
  }
}

/**
 * Asks the system to uninstall an app (the user confirms in a system dialog).
 *
 * @param pkg - Package name.
 * @returns False when the dialog couldn't be shown.
 */
export function uninstallApp(pkg: string): boolean {
  return getAppManager().uninstall(pkg);
}

/**
 * Opens the app's page in Android settings (clear cache and storage live there).
 *
 * @param pkg - Package name.
 * @returns False when it couldn't be opened.
 */
export function openAppSettings(pkg: string): boolean {
  return getAppManager().openAppSettings(pkg);
}
