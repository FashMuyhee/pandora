import { Pressable, StyleSheet } from 'react-native';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

/** Props for `RoundToggle`. */
export interface RoundToggleProps {
  icon: IconName;
  accessibilityLabel: string;
  /** On: inverted ink. Leave undefined for a plain button. */
  pressed?: boolean;
  /** Missing: dimmed ("coming soon"). */
  onPress?: () => void;
  /** Red icon (Move to Trash). */
  destructive?: boolean;
}

/** 40 px round header button of the document viewers (Find, Share, More); inverts while on. */
export function RoundToggle({ icon, accessibilityLabel, pressed, onPress, destructive }: RoundToggleProps) {
  const theme = useTheme();
  const on = !!pressed;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={onPress ? accessibilityLabel : `${accessibilityLabel}, coming soon`}
      accessibilityState={pressed === undefined ? { disabled: !onPress } : { selected: on, disabled: !onPress }}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed: down }) => [
        styles.button,
        { backgroundColor: on ? theme.colors.primary : down ? theme.colors.pressed : theme.colors.control, opacity: onPress ? 1 : 0.4 },
      ]}
    >
      <Icon name={icon} size={18} color={on ? theme.colors.onPrimary : destructive ? theme.colors.danger : theme.colors.text} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
