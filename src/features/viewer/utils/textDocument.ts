/** Splitting, measuring and searching text for the text viewer. Pure, no React. */

import { formatBytes, plural } from '@/lib/format';

/** A loaded text file, ready to show. */
export interface TextDocument {
  lines: string[];
  /** "LF" or "CRLF". */
  lineEnding: 'LF' | 'CRLF';
}

/**
 * Splits file text into lines and notes its line ending.
 *
 * @param text - Whole file contents.
 * @returns The lines (without endings) and the dominant line ending.
 */
export function parseText(text: string): TextDocument {
  const lineEnding = text.includes('\r\n') ? 'CRLF' : 'LF';
  return { lines: text.split(/\r?\n/), lineEnding };
}

/**
 * Joins edited lines back with the file's own line ending.
 *
 * @param text - Edited text (any line endings).
 * @param lineEnding - Ending to write.
 * @returns Text ready to save.
 */
export function withLineEnding(text: string, lineEnding: 'LF' | 'CRLF'): string {
  const lf = text.replace(/\r\n/g, '\n');
  return lineEnding === 'CRLF' ? lf.replace(/\n/g, '\r\n') : lf;
}

/**
 * Header subtitle: "28 lines · 1.1 KB".
 *
 * @param lines - Line count.
 * @param bytes - File size.
 * @returns The label.
 */
export function textSummary(lines: number, bytes: number): string {
  return `${plural(lines, 'line')} · ${formatBytes(bytes)}`;
}

/** Where a search query matches: line index and character ranges on it. */
export interface LineMatches {
  line: number;
  ranges: [start: number, end: number][];
}

/**
 * Finds every case-insensitive match of `query`.
 *
 * @param lines - Document lines.
 * @param query - Text to find; empty finds nothing.
 * @returns Matches grouped by line, in order, plus the total count.
 */
export function findInLines(lines: string[], query: string): { byLine: Map<number, LineMatches>; order: number[]; total: number } {
  const byLine = new Map<number, LineMatches>();
  const order: number[] = [];
  let total = 0;
  const needle = query.toLowerCase();
  if (!needle) return { byLine, order, total };
  lines.forEach((line, i) => {
    const hay = line.toLowerCase();
    const ranges: [number, number][] = [];
    for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + needle.length)) ranges.push([at, at + needle.length]);
    if (ranges.length === 0) return;
    byLine.set(i, { line: i, ranges });
    order.push(i);
    total += ranges.length;
  });
  return { byLine, order, total };
}
