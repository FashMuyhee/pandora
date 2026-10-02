import type { CategoryScan, FileCategory } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';
import type { Theme } from '@/theme';

/** A quick filter chip on Home. */
export interface QuickFilter {
  label: string;
  icon: IconName;
  /** Colour for the icon. */
  color: (theme: Theme) => string;
  /** Category whose file count is shown, if any. */
  countOf?: keyof Pick<CategoryScan, 'audio' | 'apps' | 'archives'>;
  /** Folder under internal storage to open, or a category to list. */
  target: { folder: string } | { category: FileCategory };
}

/** Quick filter chips under the category tiles. */
export const QUICK_FILTERS: QuickFilter[] = [
  { label: 'Downloads', icon: 'download', color: (t) => t.colors.accent, target: { folder: 'Download' } },
  { label: 'Audio', icon: 'audio', color: (t) => t.colors.category.audio, countOf: 'audio', target: { category: 'audio' } },
  { label: 'APKs', icon: 'apk', color: (t) => t.colors.category.apps, countOf: 'apps', target: { category: 'apps' } },
  { label: 'Archives', icon: 'archive', color: (t) => t.colors.category.archives, countOf: 'archives', target: { category: 'archives' } },
];

/** How many files the "Recent" row on Home shows. */
export const RECENT_COUNT = 3;

/** How many favourites Home shows, newest first (two rows of cards). */
export const FAVOURITES_COUNT = 6;
