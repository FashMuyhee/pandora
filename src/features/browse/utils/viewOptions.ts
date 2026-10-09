/** Reading, writing and interpreting folder view options. */

import type { SortKey } from 'pandora-core';

import { keys, readPersisted, writePersisted } from '@/lib/store';

import { DEFAULT_VIEW_OPTIONS } from '../constants';
import type { FolderSort, Order, ViewOptions } from '../types';

type PerFolder = Record<string, ViewOptions>;

/**
 * Turns the Order segment into a direction. The first segment is the "natural" order for the
 * key: A→Z for names and types, newest and largest first for dates and sizes.
 *
 * @param sort - Sort key.
 * @param order - Selected segment.
 * @returns True when the core should sort descending.
 */
export function isDescending(sort: FolderSort, order: Order): boolean {
  const descFirst = sort === 'modified' || sort === 'created' || sort === 'size';
  return descFirst ? order === 'a' : order === 'b';
}

/**
 * The core's sort key for a view sort: "created" lists by modified time first, then re-sorts
 * once the media library's dates are in.
 *
 * @param sort - View sort.
 * @returns A key the core can sort by.
 */
export function nativeSort(sort: FolderSort): SortKey {
  return sort === 'created' ? 'modified' : sort;
}

/**
 * Loads the view for a folder: its own saved view, else the default view.
 *
 * @param location - Folder path or picker URI.
 * @returns `options`, and `perFolder` true when they are folder-specific.
 */
export function loadViewOptions(location: string): { options: ViewOptions; perFolder: boolean } {
  const own = readPersisted<PerFolder>(keys.viewPerFolder, {})[location];
  if (own) return { options: { ...DEFAULT_VIEW_OPTIONS, ...own }, perFolder: true };
  return { options: { ...DEFAULT_VIEW_OPTIONS, ...readPersisted<Partial<ViewOptions>>(keys.viewDefault, {}) }, perFolder: false };
}

/**
 * Saves a view either for one folder or as the default for all folders. Saving as default also
 * drops this folder's own view so it follows the default.
 *
 * @param location - Folder path or picker URI.
 * @param options - The view to save.
 * @param perFolder - True to save for this folder only.
 */
export function saveViewOptions(location: string, options: ViewOptions, perFolder: boolean): void {
  const folders = readPersisted<PerFolder>(keys.viewPerFolder, {});
  if (perFolder) {
    folders[location] = options;
  } else {
    delete folders[location];
    writePersisted(keys.viewDefault, options);
  }
  writePersisted(keys.viewPerFolder, folders);
}

/**
 * Signature of everything that affects sort order, used to tell whether a listing needs
 * re-sorting.
 *
 * @param options - Current view.
 * @returns A string like "modified:true:true".
 */
export function sortSignature(options: ViewOptions): string {
  return `${options.sort}:${isDescending(options.sort, options.order)}:${options.foldersFirst}`;
}

/**
 * Signature of everything that changes which rows show and in what order (all but the layout,
 * which remounts the list anyway). The folder list scrolls back to the top when it changes.
 *
 * @param options - Current view.
 * @returns A string like "modified:true:true:none:false".
 */
export function rowOrderSignature(options: ViewOptions): string {
  return `${sortSignature(options)}:${options.group}:${options.showHidden}`;
}
