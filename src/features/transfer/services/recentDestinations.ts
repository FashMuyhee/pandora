/** Folders recently copied or moved into, for the destination picker's "Recent" row. */

import { keys, readPersisted, writePersisted } from '@/lib/store';

/** How many recent destinations are kept. */
const MAX_RECENT = 5;

/**
 * Moves a folder to the front of the recent list.
 *
 * @param folder - Absolute folder path that just received items.
 */
export function rememberDestination(folder: string): void {
  const list = readPersisted<string[]>(keys.recentDestinations, []).filter((p) => p !== folder);
  writePersisted(keys.recentDestinations, [folder, ...list].slice(0, MAX_RECENT));
}
