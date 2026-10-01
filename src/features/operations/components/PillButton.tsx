import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `PillButton`. */
export interface PillButtonProps {
  label: string;
  onPress: () => void;
}

/** Small rounded text button for screen headers ("Pause all"). */
export function PillButton({ label, onPress }: PillButtonProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
    >
      <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pill: { height: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center' },
});
