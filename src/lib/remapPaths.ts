/** Keeps saved paths (pins, favourites) pointing at the right place after files change. Pure, no React. */

/**
 * Applies in-app file changes to a list of saved items: a renamed or moved item (or one inside a
 * renamed or moved folder) follows it, a removed one is dropped.
 *
 * @param items - Current items, each with an absolute `path`.
 * @param removed - Paths that disappeared.
 * @param added - Paths that appeared; when as long as `removed`, `added[i]` is where `removed[i]` went.
 * @returns The new list, or `items` itself when nothing changed.
 */
export function remapPaths<T extends { path: string }>(items: T[], removed: string[], added: string[]): T[] {
  if (removed.length === 0 || items.length === 0) return items;
  const paired = removed.length === added.length;
  let changed = false;
  const next: T[] = [];
  for (const item of items) {
    const i = removed.findIndex((r) => item.path === r || item.path.startsWith(r + '/'));
    if (i < 0) {
      next.push(item);
      continue;
    }
    changed = true;
    const path = paired ? added[i]! + item.path.slice(removed[i]!.length) : null;
    // A move onto an already saved path would duplicate it.
    if (path && !next.some((p) => p.path === path)) next.push({ ...item, path });
  }
  return changed ? next : items;
}
