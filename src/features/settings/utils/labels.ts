/** Summary strings for Settings rows. */

import type { AccessMode } from '@/features/access/types';
import { capitalize, plural } from '@/lib/format';
import type { ThemeSettings } from '@/theme';

import { THEME_OPTIONS } from '../constants';

/**
 * @param theme - Theme preference.
 * @returns Its display name ("System", "AMOLED").
 */
export function themeName(theme: ThemeSettings['theme']): string {
  return THEME_OPTIONS.find((t) => t.value === theme)?.name ?? capitalize(theme);
}

/**
 * Subtitle of the Appearance row.
 *
 * @param settings - Current theme settings.
 * @returns e.g. "System · Iris accent · Comfortable".
 */
export function appearanceSummary(settings: ThemeSettings): string {
  return `${themeName(settings.theme)} · ${capitalize(settings.accent)} accent · ${capitalize(settings.density)}`;
}

/**
 * Subtitle of the Storage access row.
 *
 * @param mode - Current access mode.
 * @param folderCount - Number of picker-granted folders.
 * @returns "All files", "2 picked folders" or "No access yet".
 */
export function storageAccessSummary(mode: AccessMode, folderCount: number): string {
  if (mode === 'all') return 'All files';
  if (mode === 'folders') return plural(folderCount, 'picked folder');
  return 'No access yet';
}
