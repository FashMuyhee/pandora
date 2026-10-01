import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Icon, type IconName } from './Icon';

/** Props for `RoundButton`. */
export interface RoundButtonProps {
  icon: IconName;
  /** Required: icon-only buttons need a spoken label. */
  label: string;
  onPress: () => void;
  strokeWidth?: number;
}

/** 40 px borderless round button on the control surface (folder top bar actions). */
export function RoundButton({ icon, label, onPress, strokeWidth = 1.9 }: RoundButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control },
      ]}
    >
      <Icon name={icon} size={18} color={theme.colors.text} strokeWidth={strokeWidth} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
