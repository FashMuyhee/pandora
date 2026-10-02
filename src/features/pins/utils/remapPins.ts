/** Keeps pins pointing at the right place after files change. Pure, no React. */

import type { Pin } from '../types';

/**
 * Applies in-app file changes to the pin list: a renamed or moved pin (or a pin inside a renamed
 * or moved folder) follows it, a removed one is dropped.
 *
 * @param pins - Current pins.
 * @param removed - Paths that disappeared.
 * @param added - Paths that appeared; when as long as `removed`, `added[i]` is where `removed[i]` went.
 * @returns The new list, or `pins` itself when nothing changed.
 */
export function remapPins(pins: Pin[], removed: string[], added: string[]): Pin[] {
  if (removed.length === 0 || pins.length === 0) return pins;
  const paired = removed.length === added.length;
  let changed = false;
  const next: Pin[] = [];
  for (const pin of pins) {
    const i = removed.findIndex((r) => pin.path === r || pin.path.startsWith(r + '/'));
    if (i < 0) {
      next.push(pin);
      continue;
    }
    changed = true;
    const path = paired ? added[i]! + pin.path.slice(removed[i]!.length) : null;
    // A move onto an already pinned path would duplicate it.
    if (path && !next.some((p) => p.path === path)) next.push({ ...pin, path });
  }
  return changed ? next : pins;
}
