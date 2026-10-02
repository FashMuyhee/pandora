/** Which thumbnails the viewer's strip shows. Pure, no React. */

/**
 * A window of up to `size` indexes around `index`, clamped to the list.
 *
 * @param index - Current picture.
 * @param count - Number of pictures.
 * @param size - Most thumbnails to show (default 7, as in the design).
 * @returns Indexes to draw, in order.
 */
export function stripWindow(index: number, count: number, size = 7): number[] {
  const len = Math.min(size, count);
  const start = Math.max(0, Math.min(index - Math.floor(len / 2), count - len));
  return Array.from({ length: len }, (_, i) => start + i);
}
