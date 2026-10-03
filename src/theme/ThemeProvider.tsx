import { createContext, use, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { keys, usePersisted } from '@/lib/store';

import { accents, palettes, type AccentName, type Palette, type SchemeName } from './palettes';
import { motion, radius, size, space, springs, type } from './tokens';

/** User's theme choice; "system" follows the OS light/dark setting. */
export type ThemePreference = 'system' | 'light' | 'dark' | 'amoled';
/** Full springs, or short fades only (Reduced). */
export type MotionPreference = 'full' | 'reduced';
/** List row height: 62 px comfortable, 48 px compact. */
export type Density = 'comfortable' | 'compact';

/** Persisted appearance settings (Settings › Appearance). */
export interface ThemeSettings {
  theme: ThemePreference;
  accent: AccentName;
  motion: MotionPreference;
  density: Density;
}

/** Resolved theme every component reads via `useTheme()`: colours, tokens and motion flags. */
export interface Theme {
  scheme: SchemeName;
  isDark: boolean;
  colors: Palette & {
    accent: string;
    accentSoft: string;
    /** Accent-tinted text on `accentSoft`. */
    accentInk: string;
  };
  space: typeof space;
  radius: typeof radius;
  size: typeof size;
  type: typeof type;
  springs: typeof springs;
  motion: typeof motion;
  reduceMotion: boolean;
  density: Density;
}

interface ThemeContextValue {
  theme: Theme;
  settings: ThemeSettings;
  updateSettings: (patch: Partial<ThemeSettings>) => void;
}

// Dark is the reference theme on the design canvas.
export const defaultThemeSettings: ThemeSettings = {
  theme: 'system',
  accent: 'mint',
  motion: 'full',
  density: 'comfortable',
};

/**
 * Resolves palette, accent and tokens into a `Theme`.
 *
 * @param scheme - Concrete colour scheme (system already resolved).
 * @param settings - User appearance settings.
 * @returns The theme object.
 */
export function buildTheme(scheme: SchemeName, settings: ThemeSettings): Theme {
  const palette = palettes[scheme];
  const accent = accents[settings.accent];
  const isDark = scheme !== 'light';
  const accentColor = isDark ? accent.dark : accent.light;
  const accentSoft = isDark ? accent.darkSoft : accent.lightSoft;
  return {
    scheme,
    isDark,
    colors: {
      ...palette,
      accent: accentColor,
      accentSoft,
      accentInk: isDark ? accent.darkInk : accent.light,
      // The accent carries the whole app: filled buttons, selected chips and toggles, the dock's
      // active tab, and folders. Dark accents are light and light accents are deep, so the
      // palette's onPrimary ink stays readable on all of them.
      primary: accentColor,
      dock: { ...palette.dock, activeBackground: accentColor, activeForeground: palette.onPrimary },
      kinds: { ...palette.kinds, folder: { fg: accentColor, bg: accentSoft } },
      category: { ...palette.category, folder: accentColor },
    },
    space,
    radius,
    size,
    type,
    springs,
    motion,
    reduceMotion: settings.motion === 'reduced',
    density: settings.density,
  };
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Theme settings persist across launches (Settings › Appearance). */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [stored, setSettings] = usePersisted<ThemeSettings>(keys.theme, defaultThemeSettings);
  // Older saves may lack newer keys.
  const settings = useMemo(() => ({ ...defaultThemeSettings, ...stored }), [stored]);

  const scheme: SchemeName =
    settings.theme === 'system' ? (system === 'light' ? 'light' : 'dark') : settings.theme;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(scheme, settings),
      settings,
      updateSettings: (patch) => setSettings((prev) => ({ ...defaultThemeSettings, ...prev, ...patch })),
    }),
    [scheme, settings, setSettings],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

/** Reads the theme context, failing loudly outside the provider. */
function useThemeContext(): ThemeContextValue {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

/**
 * @returns The current theme. Must be called inside `<ThemeProvider>`.
 */
export function useTheme(): Theme {
  return useThemeContext().theme;
}

/**
 * Appearance settings with an updater that saves instantly.
 *
 * @returns `[settings, update(patch)]`.
 */
export function useThemeSettings() {
  const { settings, updateSettings } = useThemeContext();
  return [settings, updateSettings] as const;
}
