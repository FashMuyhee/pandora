import { useCallback, useRef } from 'react';
import { createMMKV, useMMKVObject } from 'react-native-mmkv';

/** App-wide key/value store (MMKV, synchronous, Nitro-backed). */
export const store = createMMKV({ id: 'pandora' });

export const keys = {
  theme: 'settings.theme',
  onboarded: 'onboarding.done',
  grantedFolders: 'access.folders',
  viewDefault: 'view.default',
  viewPerFolder: 'view.folders',
} as const;

/** Persisted JSON value with a fallback; the setter is stable and accepts a value or an updater. */
export function usePersisted<T>(key: string, fallback: T) {
  const [value, setValue] = useMMKVObject<T>(key, store);
  // The fallback is a constant per call site; keep the first one so the setter stays stable.
  const fallbackRef = useRef(fallback);
  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      setValue((prev) => (typeof next === 'function' ? (next as (prev: T) => T)(prev ?? fallbackRef.current) : next));
    },
    [setValue],
  );
  return [value ?? fallback, set] as const;
}

export function readPersisted<T>(key: string, fallback: T): T {
  const raw = store.getString(key);
  if (raw == null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
