import { Pressable, StyleSheet } from 'react-native';

import { useTheme } from '@/theme';

import { Icon } from './Icon';

/** Props for `ClearButton`. */
export interface ClearButtonProps {
  onPress: () => void;
  /** Spoken label, e.g. "Clear query". */
  accessibilityLabel: string;
  /** Circle fill (defaults to the raised surface). */
  background?: string;
}

/** 36 px round "×" button placed at the end of a text field. */
export function ClearButton({ onPress, accessibilityLabel, background }: ClearButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[styles.button, { backgroundColor: background ?? theme.colors.surfaceRaised }]}
    >
      <Icon name="close" size={14} color={theme.colors.text} strokeWidth={2.4} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
