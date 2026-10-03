/** QR drawing. Pure functions. */

/**
 * One SVG path covering every dark module, so the code draws as a single element.
 *
 * @param rows - Rows of '1' (dark) / '0' (light).
 * @returns Path data in module units (one unit per module).
 */
export function qrPath(rows: string[]): string {
  let d = '';
  rows.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (row[x] !== '1') {
        x++;
        continue;
      }
      // Merge a horizontal run of dark modules into one rectangle.
      let end = x;
      while (end < row.length && row[end] === '1') end++;
      d += `M${x} ${y}h${end - x}v1h${x - end}z`;
      x = end;
    }
  });
  return d;
}
