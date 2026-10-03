/**
 * Files & trash settings that aren't part of the folder view: whether deletes go to the trash,
 * whether they ask first, and video previews. Kept parsed in memory because list rows read them.
 */

import { keys, readPersisted, writePersisted } from '@/lib/store';

/** Files & trash switches. */
export interface FilesSettings {
  /** Deletes go to the trash (else they're permanent by default). */
  useTrash: boolean;
  /** Show the delete sheet; off moves straight to the trash (with Undo). */
  confirmDelete: boolean;
  /** Draw video frames as thumbnails. */
  videoThumbs: boolean;
}

const DEFAULTS: FilesSettings = { useTrash: true, confirmDelete: true, videoThumbs: true };

let cached: FilesSettings | null = null;
const listeners = new Set<() => void>();

/** The saved settings, with defaults filled in. */
export function readFilesSettings(): FilesSettings {
  cached ??= { ...DEFAULTS, ...readPersisted<Partial<FilesSettings>>(keys.files, {}) };
  return cached;
}

/**
 * Saves a change.
 *
 * @param patch - Fields to change.
 */
export function updateFilesSettings(patch: Partial<FilesSettings>): void {
  cached = { ...readFilesSettings(), ...patch };
  writePersisted(keys.files, cached);
  listeners.forEach((l) => l());
}

/** Re-reads the settings from storage (after a backup was restored). */
export function reloadFilesSettings(): void {
  cached = null;
  listeners.forEach((l) => l());
}

/**
 * Subscribes to changes (for `useSyncExternalStore`).
 *
 * @param listener - Called after every change.
 * @returns Unsubscribe.
 */
export function subscribeFilesSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
