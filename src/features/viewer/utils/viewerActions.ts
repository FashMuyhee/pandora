/** Viewer action lists. Pure functions. */

import type { ViewerAction } from '../components/ViewerActionBar';

/** Actions that make sense on a decrypted vault copy (it isn't a real file: no trash, favourite or details). */
const PRIVATE_ICONS = new Set(['share', 'openWith']);

/**
 * The viewer bar's actions for the file on screen.
 *
 * @param actions - Every action for a normal file.
 * @param privateCopy - The file is a decrypted vault copy.
 * @returns The actions to show.
 */
export function viewerActionsFor(actions: ViewerAction[], privateCopy: boolean): ViewerAction[] {
  return privateCopy ? actions.filter((a) => PRIVATE_ICONS.has(a.icon)) : actions;
}
