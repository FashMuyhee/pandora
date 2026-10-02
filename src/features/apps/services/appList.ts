/**
 * Installed apps kept outside React, so the list and the detail screen share one read (a full
 * read with sizes takes a moment). Reloads replace the snapshot and notify subscribers.
 */

import { getAppManager, type InstalledApp } from 'pandora-core';

/** Apps as of the last read; null before the first. */
let apps: InstalledApp[] | null = null;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

/**
 * Reads the installed apps again (one read at a time).
 *
 * @returns Resolves once the snapshot is fresh.
 */
export function reloadApps(): Promise<void> {
  loading ??= getAppManager()
    .listApps()
    .then((list) => {
      apps = list;
      listeners.forEach((l) => l());
    })
    .catch(() => undefined)
    .finally(() => {
      loading = null;
    });
  return loading;
}

/**
 * Subscribes to snapshot changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after every reload.
 * @returns Unsubscribe.
 */
export function subscribeApps(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The current snapshot (stable between reloads). */
export const appsSnapshot = (): InstalledApp[] | null => apps;

/** One request per app per launch. */
const icons = new Map<string, Promise<string>>();

/**
 * An app's icon as a PNG in the app cache.
 *
 * @param pkg - Package name.
 * @returns A promise of the PNG's path, or '' when it couldn't be drawn.
 */
export function appIcon(pkg: string): Promise<string> {
  let request = icons.get(pkg);
  if (!request) {
    request = getAppManager()
      .appIcon(pkg)
      .catch(() => '');
    icons.set(pkg, request);
  }
  return request;
}
