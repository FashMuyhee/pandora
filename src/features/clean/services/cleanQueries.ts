/** The Clean tab's file groups, read from the native name index. */

import { getAppManager, getPandoraCore, type CategoryFiles } from 'pandora-core';

import { BACKUP_FOLDER } from '@/features/apps/constants';
import { LARGE_FILE_BYTES } from '@/features/category/constants';
import { extensionOf, joinPath } from '@/lib/files';

import { CLEAN_LIMIT, OLD_DOWNLOAD_MS, OLD_SCREENSHOT_MS, type CleanGroupKey } from '../constants';

const isInside = (path: string, dir: string) => path === dir || path.startsWith(`${dir}/`);

const EMPTY: CategoryFiles = { hits: [], files: 0, bytes: 0, truncated: false };

/**
 * APK files whose app is already installed at the same or a newer version. Backups made with
 * the App manager are left out: they are installed by definition, and kept on purpose.
 */
async function installedApks(root: string): Promise<CategoryFiles> {
  const all = await getPandoraCore().categoryFiles(root, 'apps', CLEAN_LIMIT);
  const backups = joinPath(root, BACKUP_FOLDER);
  // Only plain .apk files can be compared with what's installed.
  const apks = all.hits.filter((h) => extensionOf(h.entry.name) === 'apk' && !isInside(h.parentPath, backups));
  if (apks.length === 0) return EMPTY;
  const installed = new Set(await getAppManager().installedApkFiles(apks.map((h) => joinPath(h.parentPath, h.entry.name))));
  const hits = apks.filter((h) => installed.has(joinPath(h.parentPath, h.entry.name))).sort((a, b) => b.entry.size - a.entry.size);
  return { hits, files: hits.length, bytes: hits.reduce((n, h) => n + h.entry.size, 0), truncated: false };
}

/**
 * Files of one Clean group under `root`, largest first. Empty when no index covers `root`.
 *
 * @param key - Which group.
 * @param root - Storage root.
 * @param now - Reference time for the age limits (injectable for tests).
 * @returns The group's files and totals.
 */
export async function fetchCleanGroup(key: CleanGroupKey, root: string, now = Date.now()): Promise<CategoryFiles> {
  const core = getPandoraCore();
  try {
    switch (key) {
      case 'large':
        return await core.largeFiles(root, LARGE_FILE_BYTES, CLEAN_LIMIT);
      case 'oldDownloads':
        return await core.findFiles(joinPath(root, 'Download'), { modifiedBeforeMs: now - OLD_DOWNLOAD_MS, limit: CLEAN_LIMIT });
      case 'screenshots':
        return await core.findFiles(root, { folderName: 'Screenshots', category: 'photos', modifiedBeforeMs: now - OLD_SCREENSHOT_MS, limit: CLEAN_LIMIT });
      case 'thumbnails':
        return await core.findFiles(root, { folderName: '.thumbnails', limit: CLEAN_LIMIT });
      case 'installedApks':
        return await installedApks(root);
    }
  } catch {
    return EMPTY;
  }
}
