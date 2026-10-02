import type { IconName } from '@/components/ui/Icon';

/** Clean groups other than Duplicates, in display order. */
export type CleanGroupKey = 'large' | 'oldDownloads' | 'installedApks' | 'screenshots' | 'thumbnails';

/** Every group the Clean tab can include, Duplicates first. */
export type CleanKey = 'duplicates' | CleanGroupKey;

const DAY_MS = 86_400_000;

/** Downloads untouched for this long count as old. */
export const OLD_DOWNLOAD_MS = 90 * DAY_MS;

/** Screenshots older than this are offered. */
export const OLD_SCREENSHOT_MS = 30 * DAY_MS;

/** Most files one group lists (totals still count every file). */
export const CLEAN_LIMIT = 5000;

/** Copy and icon per group (Clean artboard). */
export const CLEAN_GROUPS: Record<CleanGroupKey, { title: string; icon: IconName; noun: string }> = {
  large: { title: 'Large files', icon: 'largeFiles', noun: 'file' },
  oldDownloads: { title: 'Old downloads', icon: 'download', noun: 'file' },
  installedApks: { title: 'Installed APKs', icon: 'apk', noun: 'app' },
  screenshots: { title: 'Screenshots', icon: 'image', noun: 'screenshot' },
  thumbnails: { title: 'Thumbnail caches', icon: 'gallery', noun: 'thumbnail' },
};

/** Group order on screen. */
export const CLEAN_ORDER: CleanGroupKey[] = ['large', 'oldDownloads', 'installedApks', 'screenshots', 'thumbnails'];

/**
 * Groups left out until the user ticks them. Large files are personal (videos, backups), so
 * they need a deliberate choice; everything else is safe to clear by default.
 */
export const OFF_BY_DEFAULT: ReadonlySet<CleanKey> = new Set(['large']);
