/** Labels for pinned items on Home. Pure, no React. */

import { volumeFor, volumeShortName } from '@/features/access/utils/volumes';
import { basename, dirname } from '@/lib/files';

/**
 * Where a pinned item lives, as the hint on the right of its row: the parent folder's name, or
 * the volume ("Internal", "SD card") when it sits at the top of one.
 *
 * @param path - Absolute path of the pinned file or folder.
 * @returns e.g. "Documents" or "Internal".
 */
export function pinLocation(path: string): string {
  const parent = dirname(path);
  const volume = volumeFor(path);
  return volume && parent === volume.path ? volumeShortName(volume) : basename(parent);
}
