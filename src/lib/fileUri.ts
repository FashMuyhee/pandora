/** `file://` URIs for absolute paths. Pure, no React. */

/**
 * Builds a `file://` URI with every path segment percent-encoded. A bare `file://${path}` breaks
 * on names with `#`, `?` or `%` ("Track #1.mp3", "50% off.txt"): the native side parses the
 * string as a URI, so `#` starts a fragment, `?` a query and `%` an escape, and a different (or
 * no) file is opened.
 *
 * @param path - Absolute file path.
 * @returns The encoded URI, e.g. "file:///storage/emulated/0/Music/Track%20%231.mp3".
 */
export function fileUri(path: string): string {
  return `file://${path.split('/').map(encodeURIComponent).join('/')}`;
}
