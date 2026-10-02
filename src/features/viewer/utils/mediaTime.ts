/** Clock labels for the media players. Pure, no React. */

/**
 * Formats seconds as "04:12" (or "1:02:03" past an hour).
 *
 * @param seconds - Time in seconds; negative or non-finite values count as 0.
 * @returns The clock label.
 */
export function formatClock(seconds: number): string {
  const t = Number.isFinite(seconds) ? Math.max(0, Math.round(seconds)) : 0;
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = t % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Remaining time as "-08:36".
 *
 * @param current - Position in seconds.
 * @param duration - Length in seconds.
 * @returns The countdown label.
 */
export function formatRemaining(current: number, duration: number): string {
  return `-${formatClock(Math.max(0, duration - current))}`;
}
