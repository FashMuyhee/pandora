/** App-wide persisted key/value storage (MMKV) and the hooks that read it. */

import { useCallback, useRef } from 'react';
import { createMMKV, useMMKVObject } from 'react-native-mmkv';

/** App-wide key/value store (MMKV: synchronous, Nitro-backed). */
export const store = createMMKV({ id: 'pandora' });

/** Every storage key the app uses, in one place so they never collide. */
export const keys = {
  theme: 'settings.theme',
  onboarded: 'onboarding.done',
  grantedFolders: 'access.folders',
  viewDefault: 'view.default',
  viewPerFolder: 'view.folders',
  toolsView: 'view.default.tools',
  analyzerView: 'view.analyzer',
  /** Prefix: one key per category screen (`view.category.videos`). */
  categoryView: 'view.category',
  storageScan: 'storage.scan',
  trashRetention: 'trash.retentionDays',
  recentDestinations: 'transfer.recentDestinations',
  pins: 'home.pins',
  favourites: 'files.favourites',
  tags: 'files.tags',
  /** Security settings (app lock, lock delay, screenshots). */
  security: 'settings.security',
  /** Files & trash settings. */
  files: 'settings.files',
  /** When settings were last exported (ms). */
  backupAt: 'settings.backupAt',
} as const;

/**
 * Reactive persisted JSON value, like `useState` but saved to MMKV.
 *
 * @param key - Storage key (use one from `keys`).
 * @param fallback - Value used while nothing is stored. Treated as a per-call-site constant.
 * @returns `[value, set]`. `set` is stable and accepts a value or an updater `(prev) => next`.
 */
export function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useMMKVObject<T>(key, store);
  // Keep the first fallback so the setter's identity never changes.
  const fallbackRef = useRef(fallback);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => (typeof next === 'function' ? (next as (prev: T) => T)(prev ?? fallbackRef.current) : next));
    },
    [setValue],
  );
  return [value ?? fallback, set] as const;
}

/**
 * Reads a persisted JSON value once, outside React.
 *
 * @param key - Storage key.
 * @param fallback - Returned when the key is missing or holds invalid JSON.
 * @returns The parsed value or `fallback`.
 */
export function readPersisted<T>(key: string, fallback: T): T {
  const raw = store.getString(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

/**
 * Writes a JSON value outside React. Hooks reading the same key update automatically.
 *
 * @param key - Storage key.
 * @param value - Any JSON-serialisable value.
 */
export function writePersisted<T>(key: string, value: T): void {
  store.set(key, JSON.stringify(value));
}
