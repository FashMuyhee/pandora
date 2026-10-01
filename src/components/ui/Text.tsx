import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme, type TypeVariant } from '@/theme';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'inverse';

export interface TextProps extends RNTextProps {
  variant?: TypeVariant;
  tone?: Tone;
  color?: string;
  /** Tabular figures for sizes, counts and times. */
  tabular?: boolean;
}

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
