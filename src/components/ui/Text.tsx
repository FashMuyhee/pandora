import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme, type TypeVariant } from '@/theme';

/** Semantic text colour, resolved from the theme. */
export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'inverse';

/** Props for `Text`. */
export interface TextProps extends RNTextProps {
  /** Type ramp entry from `theme.type` (default "body"). */
  variant?: TypeVariant;
  /** Semantic colour (default "primary"). Ignored when `color` is set. */
  tone?: TextTone;
  /** Explicit colour override. */
  color?: string;
  /** Tabular figures for sizes, counts and times. */
  tabular?: boolean;
}

/** Themed text: every string in the app renders through this so type and colour stay consistent. */
export function Text({ variant = 'body', tone = 'primary', color, tabular, style, ...rest }: TextProps) {
  const theme = useTheme();
  const toneColor = {
    primary: theme.colors.text,
    secondary: theme.colors.textSecondary,
    tertiary: theme.colors.textTertiary,
    accent: theme.colors.accent,
    inverse: theme.colors.onPrimary,
  }[tone];

  return (
    <RNText
      {...rest}
      style={[
        theme.type[variant],
        { color: color ?? toneColor },
        tabular && { fontVariant: ['tabular-nums'] },
        style,
      ]}
    />
  );
}
