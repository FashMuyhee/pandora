/** Cached app icons of APK files, drawn by the native layer, for file thumbnails. */

import { getStorageAccess } from 'pandora-core';
import { useEffect, useState } from 'react';

import { extensionOf } from './files';

/** One request per APK per launch. */
const pending = new Map<string, Promise<string>>();

/**
 * Whether a file name is an APK the system can read an icon from (split bundles like .apks,
 * .xapk and .aab can't be).
 *
 * @param name - File name.
 * @returns True for ".apk".
 */
export function hasApkIcon(name: string): boolean {
  return extensionOf(name) === 'apk';
}

/**
 * Asks the native layer for an APK's app icon as a PNG in the app cache.
 *
 * @param path - Absolute path of the APK.
 * @returns A promise of the PNG's absolute path, or '' when the APK can't be read.
 */
export function apkIcon(path: string): Promise<string> {
  let request = pending.get(path);
  if (!request) {
    request = getStorageAccess()
      .apkIcon(path)
      .catch(() => '');
    pending.set(path, request);
  }
  return request;
}

/**
 * React wrapper around `apkIcon`. Results are keyed by path, so a recycled list cell never shows
 * the previous APK's icon while the new one loads.
 *
 * @param path - Absolute APK path, or `undefined` to skip (e.g. the entry is not an APK).
 * @returns A `file://` URI of the icon once ready, else null.
 */
export function useApkIcon(path: string | undefined): string | null {
  const [result, setResult] = useState<{ path: string; uri: string | null } | null>(null);

  useEffect(() => {
    if (!path) return;
    let alive = true;
    apkIcon(path).then((png) => {
      if (alive) setResult({ path, uri: png ? `file://${png}` : null });
    });
    return () => {
      alive = false;
    };
  }, [path]);

  return path && result?.path === path ? result.uri : null;
}
