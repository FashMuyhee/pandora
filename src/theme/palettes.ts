/**
 * Colour palettes taken from the Pandora UI Design canvas (docs/design/screens).
 * Dark is the reference theme (Main, Browser, Tools); Light comes from Clean/Onboarding;
 * AMOLED from Vault and the Appearance screen.
 */

export type SchemeName = 'light' | 'dark' | 'amoled';
/** Accent colour choices. */
export type AccentName = 'iris' | 'sky' | 'mint' | 'lime' | 'amber' | 'coral';

/** Every colour role for one scheme. */
export interface Palette {
  /** Screen background. */
  ground: string;
  /** Cards, list groups, tiles. */
  surface: string;
  /** Raised controls on a surface (icon wells, inputs, round buttons). */
  surfaceRaised: string;
  /** Round header buttons and segmented controls. */
  control: string;
  /** Floating chrome: sheets. */
  sheet: string;
  sheetBorder: string;
  border: string;
  /** Hairline row separators inside a surface. */
  separator: string;
  text: string;
  textSecondary: string;
  textTertiary: string;
  /** Primary fill (buttons, selected states); the theme replaces it with the accent. */
  primary: string;
  onPrimary: string;
  /** Document paper behind PDF pages (white in every scheme). */
  paper: string;
  grabber: string;
  scrim: string;
  /** Overlay drawn on rows/tiles while pressed. */
  pressed: string;
  /** Switch track when off, and its border. */
  switchOff: string;
  switchOffBorder: string;
  dock: {
    background: string;
    border: string;
    shadow: string;
    shadowOpacity: number;
    activeBackground: string;
    activeForeground: string;
    inactiveForeground: string;
  };
  success: string;
  successSoft: string;
  warning: string;
  danger: string;
  dangerSoft: string;
  /** Filled heart of a favourite (Viewer artboard). */
  favourite: string;
  /** Row icon wells per file kind (Browser artboard): icon colour + tinted well. */
  kinds: Record<FileKindTone, { fg: string; bg: string }>;
  /** Per-file-type colours (storage bar, category icons). */
  category: {
    photos: string;
    videos: string;
    apps: string;
    documents: string;
    audio: string;
    archives: string;
    folder: string;
    other: string;
    free: string;
  };
}

/** File kinds that have their own icon tint (`Palette.kinds`). */
export type FileKindTone = 'folder' | 'pdf' | 'sheet' | 'apk' | 'archive' | 'audio' | 'doc' | 'image' | 'video' | 'other';

const darkKinds: Palette['kinds'] = {
  folder: { fg: '#F5C04A', bg: '#1F1A10' },
  pdf: { fg: '#FF8F87', bg: '#231314' },
  sheet: { fg: '#7EDC9A', bg: '#12201A' },
  apk: { fg: '#A8E07A', bg: '#172012' },
  archive: { fg: '#E0C98F', bg: '#1F1C12' },
  audio: { fg: '#D5A6F0', bg: '#1D1623' },
  doc: { fg: '#8AB8FF', bg: '#14203A' },
  image: { fg: '#6FD39B', bg: '#12201A' },
  video: { fg: '#FF8A9C', bg: '#231314' },
  other: { fg: '#A1A1AA', bg: '#1F1F24' },
};

// Folder tones come from the light ChooseFolders artboard; the rest follow the same recipe.
const lightKinds: Palette['kinds'] = {
  folder: { fg: '#9E6A00', bg: '#FBF3E0' },
  pdf: { fg: '#C2410C', bg: '#FDECEA' },
  sheet: { fg: '#15803D', bg: '#E8F8EE' },
  apk: { fg: '#4D7C0F', bg: '#EEF7E2' },
  archive: { fg: '#8A6A1F', bg: '#F7F0DF' },
  audio: { fg: '#8B3FB8', bg: '#F5ECFA' },
  doc: { fg: '#2563EB', bg: '#E8F0FE' },
  image: { fg: '#15803D', bg: '#E8F8EE' },
  video: { fg: '#BE123C', bg: '#FDECEF' },
  other: { fg: '#52525B', bg: '#F1F1F3' },
};

const category = {
  photos: '#6FD39B',
  videos: '#FF8A9C',
  apps: '#A8E07A',
  documents: '#8AB8FF',
  audio: '#D5A6F0',
  archives: '#E0C98F',
  folder: '#F5C04A',
  other: '#5A5A64',
  free: '#1F1F24',
};

/** Palettes per colour scheme. */
export const palettes: Record<SchemeName, Palette> = {
  dark: {
    ground: '#0A0A0C',
    surface: '#111114',
    surfaceRaised: '#1F1F24',
    control: '#17171B',
    sheet: '#141417',
    sheetBorder: '#222228',
    border: '#26262C',
    separator: '#1B1B20',
    text: '#F5F5F7',
    textSecondary: '#A1A1AA',
    textTertiary: '#7E7E89',
    primary: '#F5F5F7',
    onPrimary: '#0A0A0C',
    paper: '#FFFFFF',
    grabber: '#3A3A42',
    scrim: 'rgba(0,0,0,0.5)',
    pressed: 'rgba(255,255,255,0.06)',
    switchOff: '#1F1F24',
    switchOffBorder: '#2E2E35',
    dock: {
      background: 'rgba(23,23,27,0.82)',
      border: 'rgba(255,255,255,0.07)',
      shadow: '#000000',
      shadowOpacity: 0.55,
      activeBackground: '#F5F5F7',
      activeForeground: '#0A0A0C',
      inactiveForeground: '#A1A1AA',
    },
    success: '#4ADE80',
    successSoft: '#12201A',
    warning: '#FBBF24',
    danger: '#FF6B6B',
    dangerSoft: '#2A1416',
    favourite: '#FF8A9C',
    kinds: darkKinds,
    category,
  },
  amoled: {
    ground: '#000000',
    surface: '#0B0B0D',
    surfaceRaised: '#17171B',
    control: '#0B0B0D',
    sheet: '#0B0B0D',
    sheetBorder: '#1E1E23',
    border: '#1E1E23',
    separator: '#141417',
    text: '#F5F5F7',
    textSecondary: '#A1A1AA',
    textTertiary: '#7E7E89',
    primary: '#F5F5F7',
    onPrimary: '#000000',
    paper: '#FFFFFF',
    grabber: '#2A2A30',
    scrim: 'rgba(0,0,0,0.7)',
    pressed: 'rgba(255,255,255,0.07)',
    switchOff: '#17171B',
    switchOffBorder: '#2A2A30',
    dock: {
      background: 'rgba(11,11,13,0.9)',
      border: '#1E1E23',
      shadow: '#000000',
      // "No shadows" on AMOLED (Appearance screen).
      shadowOpacity: 0,
      activeBackground: '#F5F5F7',
      activeForeground: '#000000',
      inactiveForeground: '#A1A1AA',
    },
    success: '#4ADE80',
    successSoft: '#0B1A12',
    warning: '#FBBF24',
    danger: '#FF6B6B',
    dangerSoft: '#2A1416',
    favourite: '#FF8A9C',
    kinds: darkKinds,
    category,
  },
  light: {
    ground: '#F7F7F8',
    surface: '#FFFFFF',
    surfaceRaised: '#F1F1F3',
    control: '#FFFFFF',
    sheet: '#FFFFFF',
    sheetBorder: '#E4E4E8',
    border: '#E4E4E8',
    separator: '#EFEFF2',
    text: '#0A0A0C',
    textSecondary: '#52525B',
    textTertiary: '#6B6B75',
    primary: '#0A0A0C',
    onPrimary: '#FFFFFF',
    paper: '#FFFFFF',
    grabber: '#C9C9CF',
    scrim: 'rgba(10,10,12,0.3)',
    pressed: 'rgba(10,10,12,0.05)',
    switchOff: '#E4E4E8',
    switchOffBorder: '#D4D4D8',
    dock: {
      background: 'rgba(255,255,255,0.86)',
      border: '#E4E4E8',
      shadow: '#0A0A0C',
      shadowOpacity: 0.12,
      activeBackground: '#0A0A0C',
      activeForeground: '#FFFFFF',
      inactiveForeground: '#52525B',
    },
    success: '#15803D',
    successSoft: '#E8F8EE',
    warning: '#B45309',
    // Not drawn on a light artboard yet; chosen for 4.5:1 on white.
    danger: '#DC2626',
    dangerSoft: '#FDECEC',
    // Not drawn on a light artboard yet; chosen for 4.5:1 on white.
    favourite: '#E11D48',
    kinds: lightKinds,
    category: { ...category, free: '#E9E9EC' },
  },
};

/** One accent in light and dark variants (base, soft background, ink). */
export interface Accent {
  /** Accent on dark/AMOLED grounds. */
  dark: string;
  /** Tinted fill behind accent content on dark grounds. */
  darkSoft: string;
  /** Accent on light grounds (darker for contrast). */
  light: string;
  lightSoft: string;
  /** Lighter tone for text on the soft fill. */
  darkInk: string;
}

/** Appearance screen swatches. Light-ground tones beyond Iris are derived (not on an artboard yet). */
export const accents: Record<AccentName, Accent> = {
  iris: { dark: '#8E8CFF', darkSoft: '#1D1D33', darkInk: '#B7B6FF', light: '#5B55F0', lightSoft: '#D9D8FF' },
  sky: { dark: '#8AB8FF', darkSoft: '#14203A', darkInk: '#B5D2FF', light: '#2563EB', lightSoft: '#DBE8FF' },
  mint: { dark: '#6FE0CF', darkSoft: '#10221F', darkInk: '#A6EDE2', light: '#0F766E', lightSoft: '#D5F5F0' },
  lime: { dark: '#A8E07A', darkSoft: '#172012', darkInk: '#C9EDA9', light: '#4D7C0F', lightSoft: '#E5F5D3' },
  amber: { dark: '#F5C04A', darkSoft: '#1F1A10', darkInk: '#F9D888', light: '#B45309', lightSoft: '#FCEFD2' },
  coral: { dark: '#FF8F87', darkSoft: '#231314', darkInk: '#FFB9B3', light: '#C2410C', lightSoft: '#FFE1DE' },
};
