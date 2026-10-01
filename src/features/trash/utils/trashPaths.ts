/** Where trash folders live. */

import { getVolumes, primaryRoot, volumeFor } from '@/features/access/utils/volumes';
import { joinPath } from '@/lib/files';

import { TRASH_DIR } from '../constants';

/**
 * Trash folder for an item: on the item's own volume, so trashing is a rename, not a copy.
 *
 * @param path - Absolute path of the item.
 * @returns e.g. "/storage/emulated/0/.Pandora/Trash".
 */
export function trashRootFor(path: string): string {
  return joinPath(volumeFor(path)?.path ?? primaryRoot(), TRASH_DIR);
}

/**
 * Every volume's trash folder (internal storage and SD cards).
 *
 * @returns Trash roots for all mounted volumes.
 */
export function allTrashRoots(): string[] {
  const volumes = getVolumes();
  return (volumes.length ? volumes.map((v) => v.path) : [primaryRoot()]).map((root) => joinPath(root, TRASH_DIR));
}

/**
 * Path of a trashed item's data, for thumbnails.
 *
 * @param root - Trash root.
 * @param id - Trash id.
 * @returns "<root>/files/<id>".
 */
export function trashedFilePath(root: string, id: string): string {
  return `${root}/files/${id}`;
}

/**
 * Groups values by the trash root they belong to.
 *
 * @param items - Values to group.
 * @param rootOf - Returns the trash root of a value.
 * @returns Map of root → values, in first-seen order.
 */
export function groupByRoot<T>(items: T[], rootOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const root = rootOf(item);
    const list = groups.get(root);
    if (list) list.push(item);
    else groups.set(root, [item]);
  }
  return groups;
}
