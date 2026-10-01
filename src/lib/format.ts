const UNITS = ['B', 'KB', 'MB', 'GB', 'TB'] as const;

/** Decimal (SI) sizes like the design: "83.4 GB", "248 KB", "3.2 MB". */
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

/** Splits a size into number and unit for the large storage figure. */
export function splitBytes(bytes: number): { value: string; unit: string } {
  const [value, unit] = formatBytes(bytes).split(' ');
  return { value: value ?? '0', unit: unit ?? 'B' };
}

/** "09:14" today, "Yesterday", else "28 Sep" (Browser artboard). */
export function formatDate(ms: number, now = Date.now()): string {
  const day = 86_400_000;
  const startOfToday = new Date(now).setHours(0, 0, 0, 0);
  if (ms >= startOfToday) {
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  if (ms >= startOfToday - day) return 'Yesterday';
  return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

/** Converts a file:// URI from expo-file-system into a POSIX path for pandora-core. */
export function uriToPath(uri: string): string {
  return decodeURIComponent(uri.replace(/^file:\/\//, '')).replace(/\/$/, '');
}

/** "48,210" */
export function formatCount(n: number): string {
  return Math.round(n).toLocaleString('en-US');
}
