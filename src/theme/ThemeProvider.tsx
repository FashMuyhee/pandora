import { createContext, use, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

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

export function ThemeProvider({
  children,
  initialSettings = defaultThemeSettings,
}: {
  children: ReactNode;
  initialSettings?: ThemeSettings;
}) {
  const system = useColorScheme();
  const [settings, setSettings] = useState(initialSettings);

  const scheme: SchemeName =
    settings.theme === 'system' ? (system === 'light' ? 'light' : 'dark') : settings.theme;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: buildTheme(scheme, settings),
      settings,
      updateSettings: (patch) => setSettings((prev) => ({ ...prev, ...patch })),
    }),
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
