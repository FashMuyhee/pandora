import type { AccentName, ThemePreference } from '@/theme';

/** Theme choices with the note shown under the picker. */
export const THEME_OPTIONS: { value: ThemePreference; name: string; note: string }[] = [
  { value: 'system', name: 'System', note: 'Follows Android. Light by day, dark at night.' },
  { value: 'light', name: 'Light', note: 'Light grounds, black primary buttons.' },
  { value: 'dark', name: 'Dark', note: 'Near-black grounds with soft grey cards.' },
  { value: 'amoled', name: 'AMOLED', note: 'True black. Saves battery on OLED screens. No shadows.' },
];

/** Accent swatches in display order. */
export const ACCENT_OPTIONS: AccentName[] = ['iris', 'sky', 'mint', 'lime', 'amber', 'coral'];

/** Accent used when nothing is chosen. */
export const DEFAULT_ACCENT: AccentName = 'iris';

/** "Empty automatically after" choices in days; 0 = never (FilesSettings artboard). */
export const TRASH_DAYS: { value: string; label: string }[] = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
  { value: '60', label: '60 days' },
  { value: '0', label: 'Never' },
];

/** "Default sort" choices (FilesSettings artboard). */
export const DEFAULT_SORTS: { value: 'name' | 'modified' | 'size'; label: string }[] = [
  { value: 'name', label: 'Name' },
  { value: 'modified', label: 'Date' },
  { value: 'size', label: 'Size' },
];
