/** Squarified treemap layout (Bruls et al.), as in the AnalyzerMap artboard. Pure, no React. */

/** Something with a size to place. */
export interface Sized {
  bytes: number;
}

/**
 * Places items in a rectangle so each area matches its share and blocks stay close to square.
 *
 * @param items - Items to place, largest first; zero-sized items get no space.
 * @param width - Map width in px.
 * @param height - Map height in px.
 * @returns The items with `x`, `y`, `w`, `h`, in the same order.
 */
export function squarify<T extends Sized>(items: T[], width: number, height: number): (T & { x: number; y: number; w: number; h: number })[] {
  const total = items.reduce((n, i) => n + i.bytes, 0);
  const out: (T & { x: number; y: number; w: number; h: number })[] = [];
  if (total <= 0 || width <= 0 || height <= 0) return out;
  const scale = (width * height) / total;
  let rest = items.filter((i) => i.bytes > 0).map((i) => ({ item: i, a: i.bytes * scale }));
  let x = 0;
  let y = 0;
  let w = width;
  let h = height;

  while (rest.length > 0) {
    const side = Math.min(w, h);
    const worst = (row: { a: number }[]) => {
      const sum = row.reduce((n, q) => n + q.a, 0);
      const max = Math.max(...row.map((q) => q.a));
      const min = Math.min(...row.map((q) => q.a));
      return Math.max((side * side * max) / (sum * sum), (sum * sum) / (side * side * min));
    };
    const row = [rest[0]!];
    let k = 1;
    while (k < rest.length && worst([...row, rest[k]!]) <= worst(row)) row.push(rest[k++]!);
    const sum = row.reduce((n, q) => n + q.a, 0);
    if (w >= h) {
      const cw = sum / h;
      let cy = y;
      for (const q of row) {
        const rh = q.a / cw;
        out.push({ ...q.item, x, y: cy, w: cw, h: rh });
        cy += rh;
      }
      x += cw;
      w -= cw;
    } else {
      const rh = sum / w;
      let cx = x;
      for (const q of row) {
        const rw = q.a / rh;
        out.push({ ...q.item, x: cx, y, w: rw, h: rh });
        cx += rw;
      }
      y += rh;
      h -= rh;
    }
    rest = rest.slice(k);
  }
  return out;
}
