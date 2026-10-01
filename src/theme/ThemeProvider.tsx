import { createContext, use, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { keys, usePersisted } from '@/lib/store';

import { accents, palettes, type AccentName, type Palette, type SchemeName } from './palettes';
import { motion, radius, size, space, springs, type } from './tokens';

export type ThemePreference = 'system' | 'light' | 'dark' | 'amoled';
export type MotionPreference = 'full' | 'reduced';
export type Density = 'comfortable' | 'compact';

export interface ThemeSettings {
  theme: ThemePreference;
  accent: AccentName;
  motion: MotionPreference;
  density: Density;
}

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
  accent: 'iris',
  motion: 'full',
  density: 'comfortable',
};

export function buildTheme(scheme: SchemeName, settings: ThemeSettings): Theme {
  const palette = palettes[scheme];
  const accent = accents[settings.accent];
  const isDark = scheme !== 'light';
  return {
    scheme,
    isDark,
    colors: {
      ...palette,
      accent: isDark ? accent.dark : accent.light,
      accentSoft: isDark ? accent.darkSoft : accent.lightSoft,
      accentInk: isDark ? accent.darkInk : accent.light,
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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- setter identity changes each render
    [scheme, settings],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}

export function useTheme(): Theme {
  return useThemeContext().theme;
}

export function useThemeSettings() {
  const { settings, updateSettings } = useThemeContext();
  return [settings, updateSettings] as const;
}
