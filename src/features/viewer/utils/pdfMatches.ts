/** Turns native PDF search hits into individual matches the viewer steps through and draws. Pure. */

import type { PdfSearchHit } from 'pandora-core';

/** A box on a page, as fractions (0..1) of the page's width and height from its top-left corner. */
export interface PdfRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** One search match: its page and its boxes (several when the match wraps lines). */
export interface PdfMatch {
  page: number;
  rects: PdfRect[];
}

/**
 * Splits per-page hits into matches, in reading order (page, then order on the page).
 *
 * @param hits - Results of `searchPdf`.
 * @returns Every match with its boxes.
 */
export function toMatches(hits: readonly PdfSearchHit[]): PdfMatch[] {
  const out: PdfMatch[] = [];
  for (const hit of hits) {
    let at = 0;
    for (const n of hit.rectCounts) {
      const rects: PdfRect[] = [];
      for (let k = 0; k < n; k++, at += 4) {
        rects.push({ x: hit.rects[at]!, y: hit.rects[at + 1]!, w: hit.rects[at + 2]!, h: hit.rects[at + 3]! });
      }
      out.push({ page: hit.page, rects });
    }
  }
  return out;
}

/**
 * Every match box per page, so each page draws only its own (and keeps the same array between
 * renders while results don't change).
 *
 * @param matches - From `toMatches`.
 * @returns Page index → boxes on that page.
 */
export function rectsByPage(matches: readonly PdfMatch[]): Map<number, PdfRect[]> {
  const map = new Map<number, PdfRect[]>();
  for (const m of matches) {
    const list = map.get(m.page);
    if (list) list.push(...m.rects);
    else map.set(m.page, [...m.rects]);
  }
  return map;
}
