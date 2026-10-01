import type { CategoryScan } from 'pandora-core';

import type { IconName } from '@/components/ui/Icon';
import type { Theme } from '@/theme';

/** Folders pinned on Home (fixed for now): name under internal storage + hint on the right. */
export const PINNED_FOLDERS: { name: string; hint: string }[] = [
  { name: 'Download', hint: 'Internal' },
  { name: 'DCIM', hint: 'Camera' },
  { name: 'Documents', hint: 'Internal' },
];

/** A quick filter chip on Home. */
export interface QuickFilter {
  label: string;
  icon: IconName;
  /** Colour for the icon. */
  color: (theme: Theme) => string;
  /** Category whose file count is shown, if any. */
  countOf?: keyof Pick<CategoryScan, 'audio' | 'apps' | 'archives'>;
  /** Folder under internal storage to open, or a search query to run. */
  target: { folder: string } | { query: string };
}

/** Quick filter chips under the category tiles. */
export const QUICK_FILTERS: QuickFilter[] = [
  { label: 'Downloads', icon: 'download', color: (t) => t.colors.accent, target: { folder: 'Download' } },
  { label: 'Audio', icon: 'audio', color: (t) => t.colors.category.audio, countOf: 'audio', target: { query: '.mp3' } },
  { label: 'APKs', icon: 'apk', color: (t) => t.colors.category.apps, countOf: 'apps', target: { query: '.apk' } },
  { label: 'Archives', icon: 'archive', color: (t) => t.colors.category.archives, countOf: 'archives', target: { query: '.zip' } },
];
