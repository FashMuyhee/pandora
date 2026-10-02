/** Colours of analyzer types. Pure, no React. */

import type { Palette } from '@/theme';

import { APP_DATA_COLOR, type UsageType } from '../constants';

/**
 * Colour of a usage type, from the theme's category colours.
 *
 * @param type - Usage type.
 * @param category - `theme.colors.category`.
 * @returns A hex colour.
 */
export function typeColor(type: UsageType, category: Palette['category']): string {
  if (type === 'data') return APP_DATA_COLOR;
  return category[type];
}
