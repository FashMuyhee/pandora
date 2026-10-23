/** Rewrites links the system hands the router. Pure, no React. */

/**
 * Whether a system URL is a file another app handed over ("Open with"), not a `pandora://` link.
 *
 * @param path - Whatever the system passed.
 * @returns True for content:// and file:// URLs.
 */
export function isSystemFile(path: string): boolean {
  return /^(content|file):/i.test(path);
}

/** Screens a `pandora://` link may open, with the param that carries the path. */
const LINKABLE: Record<string, string> = { folder: '/folder', archive: '/archive', viewer: '/viewer', wifi: '/wifi' };

/**
 * Turns an incoming system URL into a route. Files from other apps (content:// and file://) are
 * handled by the inbox, not the router, so they land on Home. `pandora://folder?path=…`,
 * `pandora://files/folder?path=…`, `pandora://archive?path=…`, `pandora://viewer?path=…` and
 * `pandora://wifi` (the launcher shortcut) open those screens; anything else unknown goes Home
 * instead of a "not found" page.
 *
 * @param path - Whatever the system passed (a URL or a path).
 * @returns The route to open.
 */
export function rewriteSystemPath(path: string): string {
  if (isSystemFile(path)) return '/';
  const match = /^pandora:\/\/(?:files\/)?([a-z]+)\/?(\?.*)?$/i.exec(path);
  // Other apps can send any pandora:// link; only the screens above may be opened from outside.
  if (!match) return /^pandora:/i.test(path) ? '/' : path;
  const route = LINKABLE[match[1]!.toLowerCase()];
  return route ? `${route}${match[2] ?? ''}` : '/';
}
