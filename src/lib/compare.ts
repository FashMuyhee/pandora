/** Fast string ordering for big lists. Pure functions, no React. */

const isDigit = (c: number) => c >= 48 && c <= 57;
/** ASCII lower-casing of one UTF-16 code unit; other characters compare as they are. */
const lower = (c: number) => (c >= 65 && c <= 90 ? c + 32 : c);

/**
 * Natural, case-insensitive order ("IMG_2" before "IMG_10"), the same as the native core's file
 * sort. Unlike `localeCompare`, it allocates nothing and never calls into ICU, so sorting
 * thousands of names stays a few milliseconds on the JS thread.
 *
 * @param a - First string.
 * @param b - Second string.
 * @returns Negative when `a` sorts first, positive when `b` does, 0 when equal.
 */
export function naturalCompare(a: string, b: string): number {
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const ca = a.charCodeAt(i);
    const cb = b.charCodeAt(j);
    if (isDigit(ca) && isDigit(cb)) {
      // Numeric runs by value: skip leading zeros, then the longer run is bigger, then digits.
      let zi = i;
      let zj = j;
      while (zi < a.length && a.charCodeAt(zi) === 48) zi++;
      while (zj < b.length && b.charCodeAt(zj) === 48) zj++;
      let ei = zi;
      let ej = zj;
      while (ei < a.length && isDigit(a.charCodeAt(ei))) ei++;
      while (ej < b.length && isDigit(b.charCodeAt(ej))) ej++;
      if (ei - zi !== ej - zj) return ei - zi - (ej - zj);
      for (let k = 0; k < ei - zi; k++) {
        const d = a.charCodeAt(zi + k) - b.charCodeAt(zj + k);
        if (d !== 0) return d;
      }
      // Same value: fewer leading zeros first ("1" before "01").
      if (zi - i !== zj - j) return zi - i - (zj - j);
      i = ei;
      j = ej;
      continue;
    }
    const d = lower(ca) - lower(cb);
    if (d !== 0) return d;
    i++;
    j++;
  }
  return a.length - i - (b.length - j);
}

/**
 * Sorts by a key computed once per item instead of once per comparison (what makes sorting
 * thousands of items by name or extension cheap).
 *
 * @param items - Items to sort; not modified.
 * @param key - Sort key of an item: a number, or a string compared with {@link naturalCompare}.
 * @param tieBreak - Order for items whose keys are equal.
 * @param descending - Reverses the key order (not the tie-break).
 * @returns A new, sorted array.
 */
export function sortByKey<T>(items: readonly T[], key: (item: T) => number | string, tieBreak: (a: T, b: T) => number, descending = false): T[] {
  const dir = descending ? -1 : 1;
  const keyed = items.map((item) => ({ item, k: key(item) }));
  keyed.sort((a, b) => {
    const c = typeof a.k === 'number' && typeof b.k === 'number' ? a.k - b.k : naturalCompare(String(a.k), String(b.k));
    return dir * c || tieBreak(a.item, b.item);
  });
  return keyed.map((x) => x.item);
}
