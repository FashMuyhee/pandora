import { Pressable } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Visual style of a `Button`. */
export type ButtonVariant = 'primary' | 'secondary' | 'plain' | 'accent';

/** Props for `Button`. */
export interface ButtonProps {
  label: string;
  onPress?: () => void;
  /** primary: inverted ink · secondary: raised surface · plain: text only · accent: accent fill. */
  variant?: ButtonVariant;
  /** Trailing icon. */
  icon?: IconName;
  disabled?: boolean;
  /** Pill height in px (default 54). Heights of 58+ get a larger label. */
  height?: number;
  /** Overrides the primary background (e.g. a muted "continue without" button). */
  color?: string;
}

/** Full-width pill button from the design system. */
export function Button({ label, onPress, variant = 'primary', icon, disabled, height = 54, color }: ButtonProps) {
  const theme = useTheme();
  const bg = {
    primary: color ?? theme.colors.primary,
    secondary: theme.colors.surfaceRaised,
    plain: 'transparent',
    accent: theme.colors.accent,
  }[variant];
  const fg = variant === 'primary' || variant === 'accent' ? theme.colors.onPrimary : theme.colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        height,
        borderRadius: height / 2,
        backgroundColor: bg,
        opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        transform: [{ scale: pressed && !theme.reduceMotion ? 0.98 : 1 }],
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
      })}
    >
      <Text
        variant="body"
        color={fg}
        style={{
          fontSize: height >= 58 ? 16 : 15,
          fontFamily: variant === 'plain' ? theme.type.body.fontFamily : theme.type.label.fontFamily,
        }}
      >
        {label}
      </Text>
      {icon && <Icon name={icon} size={18} color={fg} strokeWidth={2} />}
    </Pressable>
  );
}
