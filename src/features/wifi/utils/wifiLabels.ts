/** Labels for Wi-Fi transfer. Pure functions. */

import type { WifiLogItem } from 'pandora-core';

import { formatBytes } from '@/lib/format';

/**
 * A readable browser name from a User-Agent: "Chrome on Mac", "Safari on iPhone".
 *
 * @param agent - Raw User-Agent header.
 * @returns The browser and system, or "A browser".
 */
export function browserName(agent: string): string {
  const browser = /Edg\//.test(agent)
    ? 'Edge'
    : /OPR\//.test(agent)
      ? 'Opera'
      : /Firefox\//.test(agent)
        ? 'Firefox'
        : /Chrome\//.test(agent)
          ? 'Chrome'
          : /Safari\//.test(agent)
            ? 'Safari'
            : 'A browser';
  const system = /iPhone|iPad/.test(agent)
    ? 'iPhone'
    : /Android/.test(agent)
      ? 'Android'
      : /Mac OS X|Macintosh/.test(agent)
        ? 'Mac'
        : /Windows/.test(agent)
          ? 'Windows'
          : /CrOS/.test(agent)
            ? 'Chromebook'
            : /Linux/.test(agent)
              ? 'Linux'
              : '';
  return system ? `${browser} on ${system}` : browser;
}

/**
 * "4 min", "1 h 12 min" since a time.
 *
 * @param sinceMs - Start time.
 * @param now - Current time.
 * @returns Short duration.
 */
export function connectedFor(sinceMs: number, now = Date.now()): string {
  const min = Math.max(0, Math.floor((now - sinceMs) / 60_000));
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${min % 60} min`;
}

/**
 * Second line of an activity row: "62%", "Sent · 212 MB", "Received · 248 KB", "Failed".
 *
 * @param item - Log entry.
 * @returns The status text.
 */
export function logMeta(item: WifiLogItem): string {
  if (item.state === 'active') return item.total > 0 ? `${Math.floor((item.bytes / item.total) * 100)}%` : formatBytes(item.bytes);
  if (item.state === 'failed') return item.upload ? 'Upload failed' : 'Download stopped';
  // Upload: browser → phone, which the phone "received".
  return `${item.upload ? 'Received' : 'Sent'} · ${formatBytes(item.total)}`;
}

/**
 * "482 916" from "482916".
 *
 * @param pin - Six digits, or ''.
 * @returns Spaced PIN, or dashes when there is none.
 */
export function spacedPin(pin: string): string {
  return pin ? `${pin.slice(0, 3)} ${pin.slice(3)}` : '––– –––';
}
