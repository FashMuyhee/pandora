/** Display formatting for sizes, counts, dates and labels. Pure functions, no React. */

const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;
const DAY_MS = 86_400_000;

/**
 * Formats a byte count with decimal (SI) units, like the design: "83.4 GB", "248 KB", "3.2 MB".
 *
 * @param bytes - Size in bytes. Non-finite or non-positive values format as "0 B".
 * @returns The human-readable size, with one decimal under 100 of a unit.
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  let value = bytes;
  let unit = 0;
  while (value >= 1000 && unit < UNITS.length - 1) {
    value /= 1000;
    unit += 1;
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1;
  return `${value.toFixed(digits).replace(/\.0$/, '')} ${UNITS[unit]}`;
}

/**
 * Splits a size into its number and unit, for the large storage figure on Home.
 *
 * @param bytes - Size in bytes.
 * @returns `{ value: "83.4", unit: "GB" }`.
 */
export function splitBytes(bytes: number): { value: string; unit: string } {
  const [value, unit] = formatBytes(bytes).split(' ');
  return { value: value ?? '0', unit: unit ?? 'B' };
}

/**
 * Short relative date used in file rows: "09:14" today, "Yesterday", "28 Sep" this year, else
 * "28 Sep 2024".
 *
 * @param ms - Timestamp in milliseconds.
 * @param now - Reference "now" (injectable for tests).
 * @returns The formatted date label.
 */
export function formatDate(ms: number, now = Date.now()): string {
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  if (ms >= startOfToday) {
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  if (ms >= startOfToday - DAY_MS) return 'Yesterday';
  return dayMonth(new Date(ms), now);
}

/** "28 Sep", with the year when it isn't the current one ("28 Sep 2024"). */
function dayMonth(d: Date, now = Date.now()): string {
  const sameYear = d.getFullYear() === new Date(now).getFullYear();
  return d.toLocaleDateString('en-GB', sameYear ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' });
}

/**
 * Long date and time for the details sheet: "1 Oct 2026, 09:14".
 *
 * @param ms - Timestamp in milliseconds.
 * @returns The formatted date and time.
 */
export function formatDateTime(ms: number): string {
  return new Date(ms).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });
}

/**
 * Coarse "how long ago" label: "just now", "4 min ago", "3 h ago", "2 d ago"; older than a week
 * it's the date ("28 Sep", or "28 Sep 2024" in another year).
 *
 * @param at - Past timestamp in milliseconds.
 * @param now - Reference "now" (injectable for tests).
 * @returns The relative time label.
 */
export function timeAgo(at: number, now = Date.now()): string {
  const mins = Math.round((now - at) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days <= 7 ? `${days} d ago` : dayMonth(new Date(at), now);
}

/**
 * Formats a count with thousands separators: 48210 → "48,210".
 *
 * @param n - The number to format (rounded to an integer).
 * @returns The formatted count.
 */
export function formatCount(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}

/**
 * Count plus a noun that agrees with it: "1 item", "24 items", "1,204 folders".
 *
 * @param n - The count.
 * @param noun - Singular noun; an "s" is appended when `n !== 1`.
 * @returns The formatted phrase.
 */
export function plural(n: number, noun: string): string {
  return `${formatCount(n)} ${noun}${n === 1 ? '' : 's'}`;
}

/**
 * Upper-cases the first letter: "iris" → "Iris".
 *
 * @param s - Any string.
 * @returns The string with its first character capitalised.
 */
export function capitalize(s: string): string {
  return s.length ? s[0]!.toUpperCase() + s.slice(1) : s;
}

/**
 * Converts a `file://` URI from expo-file-system into a POSIX path for pandora-core.
 *
 * @param uri - A `file://` URI (percent-encoded).
 * @returns The decoded absolute path, without a trailing slash.
 */
export function uriToPath(uri: string): string {
  return decodeURIComponent(uri.replace(/^file:\/\//, '')).replace(/\/$/, '');
}

/**
 * Compact date range: "14 Sep", "14–16 Sep", or "28 Aug – 16 Sep" (years added when not this year).
 *
 * @param fromMs - Earliest timestamp.
 * @param toMs - Latest timestamp.
 * @returns The range label (same-day ranges collapse to one date).
 */
export function formatDateRange(fromMs: number, toMs: number): string {
  const a = new Date(fromMs);
  const b = new Date(toMs);
  if (a.toDateString() === b.toDateString()) return dayMonth(a);
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${dayMonth(b)}`;
  }
  return `${dayMonth(a)} – ${dayMonth(b)}`;
}
