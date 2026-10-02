/**
 * Storage volume lookups (internal storage, SD cards). Mount points rarely change, so path
 * helpers read a short-lived cache instead of calling into Kotlin (StorageManager + StatFs)
 * once per breadcrumb or search result.
 */

import { getStorageAccess, type StorageVolumeInfo } from 'pandora-core';

const VOLUME_TTL_MS = 30_000;
const FALLBACK_ROOT = '/storage/emulated/0';
let volumeCache: { at: number; volumes: StorageVolumeInfo[] } | null = null;

/**
 * Reads live volumes with fresh free/total sizes and refreshes the cache the path helpers use.
 *
 * @returns Mounted volumes, or [] when the native call fails.
 */
export function getVolumes(): StorageVolumeInfo[] {
  let volumes: StorageVolumeInfo[] = [];
  try {
    volumes = getStorageAccess().getVolumes();
  } catch {
    // Treated as "no volumes".
  }
  // Longest mount path first, so the first prefix match in volumeFor is the most specific.
  volumeCache = { at: Date.now(), volumes: [...volumes].sort((a, b) => b.path.length - a.path.length) };
  return volumes;
}

const volumeListeners = new Set<() => void>();
let nativeListening = false;

/**
 * Calls `listener` when a volume is mounted, unmounted or removed (SD card, USB drive over OTG).
 * The volume cache is dropped first, so `getVolumes()` inside the listener is fresh.
 *
 * @param listener - Called with no arguments.
 * @returns Unsubscribe.
 */
export function subscribeVolumes(listener: () => void): () => void {
  volumeListeners.add(listener);
  if (!nativeListening) {
    nativeListening = true;
    try {
      getStorageAccess().setVolumeListener(() => {
        volumeCache = null;
        volumeListeners.forEach((l) => l());
      });
    } catch {
      nativeListening = false;
    }
  }
  return () => volumeListeners.delete(listener);
}

/**
 * Opens the system Storage settings, where a removable drive can be ejected. Apps can't unmount
 * volumes themselves.
 */
export function openEjectSettings(): void {
  try {
    getStorageAccess().openStorageSettings();
  } catch {
    // Nothing else to offer.
  }
}

/** Cached volumes, refreshed when older than the TTL. */
function cachedVolumes(): StorageVolumeInfo[] {
  if (!volumeCache || Date.now() - volumeCache.at > VOLUME_TTL_MS) getVolumes();
  return volumeCache!.volumes;
}

/**
 * Primary (internal) storage root.
 *
 * @returns e.g. "/storage/emulated/0".
 */
export function primaryRoot(): string {
  return cachedVolumes().find((v) => v.isPrimary)?.path ?? FALLBACK_ROOT;
}

/**
 * Finds the volume a path lives on.
 *
 * @param path - Absolute path.
 * @returns The most specific volume containing `path`, or undefined.
 */
export function volumeFor(path: string): StorageVolumeInfo | undefined {
  return cachedVolumes().find((v) => path === v.path || path.startsWith(v.path + '/'));
}

/**
 * Short name of a volume for breadcrumbs and labels.
 *
 * @param v - A volume, or undefined.
 * @returns "Internal", "SD card", the volume's label, or "Storage" when unknown.
 */
export function volumeShortName(v: StorageVolumeInfo | undefined): string {
  if (!v) return 'Storage';
  if (v.isPrimary) return 'Internal';
  return v.isRemovable ? 'SD card' : v.label;
}

/**
 * Path rewritten relative to its volume: "/storage/emulated/0/Download" → "Internal/Download".
 *
 * @param path - Absolute path.
 * @returns The friendly path, or `path` unchanged when it is on no known volume.
 */
export function displayPath(path: string): string {
  const v = volumeFor(path);
  if (!v) return path;
  return `${volumeShortName(v)}${path.slice(v.path.length)}`;
}
