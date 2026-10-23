import { Pressable, StyleSheet } from 'react-native';

import { goBack } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { Icon } from './Icon';

/** Props for `BackButton`. */
export interface BackButtonProps {
  /** Defaults to `goBack()` (Home when there is nothing to go back to). */
  onPress?: () => void;
  /** Spoken label (default "Back"). */
  accessibilityLabel?: string;
  /** Chevron colour (default the theme's text colour; the viewer draws it on black). */
  color?: string;
}

/** 44 px round back chevron used at the top-left of stacked screens. */
export function BackButton({ onPress = goBack, accessibilityLabel = 'Back', color }: BackButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
    >
      <Icon name="back" size={22} color={color ?? theme.colors.text} strokeWidth={1.9} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
