/** Sorting, filtering and labels for installed apps. Pure, no React. */

import type { InstalledApp } from 'pandora-core';

import { formatBytes, plural, timeAgo } from '@/lib/format';

import { IDLE_MS, SORT_LABELS, type AppSort, type AppTab } from '../constants';

/**
 * Everything an app takes: APKs, data and cache.
 *
 * @param app - The app.
 * @returns Bytes.
 */
export function appTotal(app: InstalledApp): number {
  return app.appBytes + app.dataBytes + app.cacheBytes;
}

/**
 * Apps of one tab matching a search, in the chosen order.
 *
 * @param apps - Every listed app.
 * @param tab - User or system apps.
 * @param query - Search text (label or package, case-insensitive); '' for all.
 * @param sort - Order.
 * @returns The visible apps.
 */
export function visibleApps(apps: InstalledApp[], tab: AppTab, query: string, sort: AppSort): InstalledApp[] {
  const q = query.trim().toLowerCase();
  const shown = apps.filter((a) => a.system === (tab === 'system') && (!q || a.label.toLowerCase().includes(q) || a.packageName.toLowerCase().includes(q)));
  const byName = (a: InstalledApp, b: InstalledApp) => a.label.localeCompare(b.label);
  if (sort === 'name') return shown.sort(byName);
  if (sort === 'recent') return shown.sort((a, b) => b.lastUsedMs - a.lastUsedMs || byName(a, b));
  return shown.sort((a, b) => appTotal(b) - appTotal(a) || byName(a, b));
}

/**
 * Second line of a row: "v5.8.2 · Used 2 h ago".
 *
 * @param app - The app.
 * @param now - Reference time (injectable for tests).
 * @returns The line.
 */
export function usedLine(app: InstalledApp, now = Date.now()): string {
  const version = app.versionName ? `v${app.versionName}` : '';
  let used = '';
  if (app.lastUsedMs > 0) used = now - app.lastUsedMs > IDLE_MS ? 'Not used in 90 days' : `Used ${timeAgo(app.lastUsedMs, now)}`;
  else if (app.sizesKnown) used = 'Not used recently';
  return [version, used].filter(Boolean).join(' · ');
}

/**
 * Summary under the title: "72 apps · 15.2 GB · sorted by size".
 *
 * @param apps - Apps in the tab (before search).
 * @param sort - Order.
 * @param tab - Tab shown.
 * @returns The line.
 */
export function listSummary(apps: InstalledApp[], sort: AppSort, tab: AppTab): string {
  const bytes = apps.reduce((n, a) => n + appTotal(a), 0);
  const tail = tab === 'system' ? 'updates only' : `sorted by ${SORT_LABELS[sort].toLowerCase()}`;
  return `${plural(apps.length, 'app')} · ${formatBytes(bytes)} · ${tail}`;
}

/**
 * "12 Mar 2026" for the detail facts.
 *
 * @param ms - Timestamp.
 * @returns The date, or "—" when unknown.
 */
export function factDate(ms: number): string {
  if (ms <= 0) return '—';
  return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}
