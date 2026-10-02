/**
 * Pinned files and folders shown on Home, persisted in MMKV. Pins follow in-app renames and
 * moves and disappear when their file is deleted (subscribed once, when this module loads).
 */

import { subscribeFileChanges } from '@/features/storage/services/fileChanges';
import { joinPath } from '@/lib/files';
import { keys, readPersisted, writePersisted } from '@/lib/store';

import { DEFAULT_PINNED_FOLDERS } from '../constants';
import type { Pin } from '../types';
import { remapPins } from '../utils/remapPins';

/**
 * Pins used while the user has never changed them.
 *
 * @param root - Internal storage root.
 * @returns The default folders as pins.
 */
export function defaultPins(root: string): Pin[] {
  return DEFAULT_PINNED_FOLDERS.map((name) => ({ path: joinPath(root, name), folder: true }));
}

/**
 * Reads the pin list outside React.
 *
 * @param root - Internal storage root, for the defaults.
 * @returns Pins, oldest first.
 */
export function readPins(root: string): Pin[] {
  return readPersisted<Pin[] | null>(keys.pins, null) ?? defaultPins(root);
}

/**
 * Pins an item, or unpins it when it is already pinned.
 *
 * @param pin - The file or folder.
 * @param root - Internal storage root, for the defaults.
 * @returns True when the item is pinned afterwards.
 */
export function togglePin(pin: Pin, root: string): boolean {
  const pins = readPins(root);
  const pinned = pins.some((p) => p.path === pin.path);
  writePersisted(keys.pins, pinned ? pins.filter((p) => p.path !== pin.path) : [...pins, pin]);
  return !pinned;
}

subscribeFileChanges(({ removed, added }) => {
  const stored = readPersisted<Pin[] | null>(keys.pins, null);
  if (!stored) return;
  const next = remapPins(stored, removed, added);
  if (next !== stored) writePersisted(keys.pins, next);
});
