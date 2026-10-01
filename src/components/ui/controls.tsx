import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Pressable with the theme's pressed overlay; use for rows, tiles and cards. */
export function Touchable({
  style,
  children,
  ...rest
}: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const theme = useTheme();
  return (
    <Pressable {...rest} style={style}>
      {({ pressed }) => (
        <>
          {children}
          {pressed && (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: 0,
                backgroundColor: theme.colors.pressed,
                borderRadius: StyleSheet.flatten(style)?.borderRadius ?? 0,
              }}
            />
          )}
        </>
      )}
    </Pressable>
  );
}

/** 34 px pill chip (filters, sort, group). Selected = inverted ink. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
  accessibilityLabel,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: ReactNode;
  accessibilityLabel?: string;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => ({
        height: 34,
        paddingHorizontal: 14,
        borderRadius: 17,
        borderWidth: 1,
        borderColor: selected ? theme.colors.primary : theme.colors.border,
        backgroundColor: selected ? theme.colors.primary : pressed ? theme.colors.pressed : 'transparent',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
      })}
    >
      <Text
        variant="callout"
        color={selected ? theme.colors.onPrimary : theme.colors.textSecondary}
        style={{ fontFamily: selected ? theme.type.label.fontFamily : theme.type.callout.fontFamily }}
      >
        {label}
      </Text>
      {icon}
    </Pressable>
  );
}

/** Two-or-more segment control on a raised track (Order, Motion, Density). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
}) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={{ flexDirection: 'row', backgroundColor: theme.colors.surfaceRaised, borderRadius: 22, padding: 4, gap: 4 }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              height: 36,
              borderRadius: 18,
              backgroundColor: on ? theme.colors.primary : 'transparent',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text
              variant="body"
              color={on ? theme.colors.onPrimary : theme.colors.textSecondary}
              style={{ fontSize: 14, fontFamily: on ? theme.type.label.fontFamily : theme.type.body.fontFamily }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** 44×26 switch from the View options / Settings artboards. */
export function SwitchKnob({ on }: { on: boolean }) {
  const theme = useTheme();
  const knob = useAnimatedStyle(
    () => ({
      transform: [{ translateX: theme.reduceMotion ? (on ? 20 : 2) : withSpring(on ? 20 : 2, theme.springs.snappy) }],
    }),
    [on],
  );
  return (
    <View
      style={{
        width: 44,
        height: 26,
        borderRadius: 13,
        borderWidth: 1,
        backgroundColor: on ? theme.colors.accent : theme.colors.switchOff,
        borderColor: on ? theme.colors.accent : theme.colors.switchOffBorder,
      }}
    >
      <Animated.View
        style={[
          { position: 'absolute', top: 2, left: 0, width: 20, height: 20, borderRadius: 10 },
          { backgroundColor: on ? theme.colors.onPrimary : theme.colors.textTertiary },
          knob,
        ]}
      />
    </View>
  );
}

/** Row with a title, optional subtitle and a trailing switch; the whole row toggles. */
export function SwitchRow({
  title,
  subtitle,
  value,
  onChange,
  last,
}: {
  title: string;
  subtitle?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  last?: boolean;
}) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={title}
      onPress={() => onChange(!value)}
      style={{
        minHeight: 56,
        paddingVertical: 8,
        paddingHorizontal: theme.space.lg,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: theme.colors.separator,
      }}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="body">{title}</Text>
        {subtitle ? (
          <Text variant="caption" tone="tertiary">
            {subtitle}
          </Text>
        ) : null}
      </View>
      <SwitchKnob on={value} />
    </Touchable>
  );
}

/** Rounded group of rows (Settings sections, sheet toggles). */
export function Group({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          borderWidth: 1,
          borderRadius: theme.radius.card,
          overflow: 'hidden',
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

/** 54–58 px pill buttons: primary (inverted ink), secondary (raised) and plain. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  height = 54,
  color,
}: {
  label: string;
  onPress?: () => void;
  variant?: 'primary' | 'secondary' | 'plain' | 'accent';
  icon?: IconName;
  disabled?: boolean;
  height?: number;
  color?: string;
}) {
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

/** Small grey section label ("Sort by", "General"). */
export function SectionLabel({ children }: { children: string }) {
  return (
    <Text variant="callout" tone="tertiary" style={{ marginHorizontal: 4, marginBottom: 8 }}>
      {children}
    </Text>
  );
}
