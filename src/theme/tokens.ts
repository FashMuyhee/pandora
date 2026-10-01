/** Layout, type and motion tokens measured from the design canvas. */

export const space = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  /** Horizontal screen gutter. */
  gutter: 20,
} as const;

/** Corner radii in px. */
export const radius = {
  sm: 8,
  md: 12,
  row: 14,
  lg: 16,
  xl: 18,
  /** Tiles and grouped lists. */
  card: 24,
  sheet: 32,
  pill: 999,
} as const;

/** Fixed component sizes in px. */
export const size = {
  /** Minimum touch target. */
  touch: 44,
  dockHeight: 64,
  dockItem: 48,
  dockBottom: 24,
  listRow: 60,
  iconSm: 16,
  icon: 20,
  iconLg: 22,
} as const;

/** Loaded font family names (Geist, Geist Mono). */
export const fontFamily = {
  regular: 'Geist_400Regular',
  medium: 'Geist_500Medium',
  semibold: 'Geist_600SemiBold',
  bold: 'Geist_700Bold',
  mono: 'GeistMono_400Regular',
  monoMedium: 'GeistMono_500Medium',
} as const;

/** One entry of the type ramp. */
export interface TextVariant {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  letterSpacing?: number;
}

/** Type ramp measured from the design canvas; rendered through `Text` `variant`. */
export const type = {
  /** Storage figure on Home. */
  display: { fontFamily: fontFamily.semibold, fontSize: 56, lineHeight: 56, letterSpacing: -2.4 },
  /** Screen titles (Tools, Clean). */
  largeTitle: { fontFamily: fontFamily.semibold, fontSize: 34, lineHeight: 40, letterSpacing: -1.2 },
  title: { fontFamily: fontFamily.semibold, fontSize: 20, lineHeight: 26, letterSpacing: -0.4 },
  headline: { fontFamily: fontFamily.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fontFamily.medium, fontSize: 15, lineHeight: 20 },
  bodyRegular: { fontFamily: fontFamily.regular, fontSize: 15, lineHeight: 20 },
  label: { fontFamily: fontFamily.semibold, fontSize: 14, lineHeight: 18 },
  callout: { fontFamily: fontFamily.medium, fontSize: 13, lineHeight: 18 },
  subhead: { fontFamily: fontFamily.regular, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: fontFamily.regular, fontSize: 12, lineHeight: 16 },
  micro: { fontFamily: fontFamily.medium, fontSize: 11, lineHeight: 14 },
  mono: { fontFamily: fontFamily.mono, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, TextVariant>;

/** Name of a type ramp entry (`Text` `variant`). */
export type TypeVariant = keyof typeof type;

/**
 * Reanimated spring presets (mass 1) from the Motion artboard.
 * smooth: open folder, sheets · bouncy: select · snappy: toggles, chips · gentle: list arrival ·
 * dock: tab bar pill and width, nearly critically damped (ζ ≈ 0.9) so it settles without wobble.
 */
export const springs = {
  smooth: { damping: 30, stiffness: 260, mass: 1 },
  bouncy: { damping: 14, stiffness: 300, mass: 1 },
  snappy: { damping: 22, stiffness: 420, mass: 1 },
  gentle: { damping: 26, stiffness: 170, mass: 1 },
  dock: { damping: 35, stiffness: 380, mass: 1 },
} as const;

/** Timing tokens for list arrival and short transitions. */
export const motion = {
  /** Delay between arriving rows. */
  stagger: 24,
  /** Only the first N visible rows animate in. */
  staggerCap: 8,
  arriveOffset: 14,
  /** Short UI transitions (colour, opacity). */
  fast: 220,
} as const;
