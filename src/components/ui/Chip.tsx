import type { ReactNode } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Props for `Chip`. */
export interface ChipProps {
  label: string;
  /** Selected chips use inverted ink (primary background). */
  selected?: boolean;
  onPress?: () => void;
  /** Leading icon name, drawn in the label colour. */
  leadingIcon?: IconName;
  /** Trailing custom node (e.g. an animated arrow). */
  trailing?: ReactNode;
  accessibilityLabel?: string;
}

/** 34 px pill chip used for filters, sort and group-by choices. */
export function Chip({ label, selected = false, onPress, leadingIcon, trailing, accessibilityLabel }: ChipProps) {
  const theme = useTheme();
  const fg = selected ? theme.colors.onPrimary : theme.colors.textSecondary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          borderColor: selected ? theme.colors.primary : theme.colors.border,
          backgroundColor: selected ? theme.colors.primary : pressed ? theme.colors.pressed : 'transparent',
          paddingHorizontal: leadingIcon ? 12 : 14,
        },
      ]}
    >
      {leadingIcon && <Icon name={leadingIcon} size={14} color={fg} strokeWidth={2} />}
      <Text
        variant="callout"
        color={fg}
        style={{ fontFamily: selected ? theme.type.label.fontFamily : theme.type.callout.fontFamily }}
      >
        {label}
      </Text>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 34, borderRadius: 17, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
