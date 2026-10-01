import { Pressable, StyleSheet } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Accent text button inside the demo notification ("Pause", "Cancel"). */
export function JobAction({ label, onPress }: { label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.button}>
      <Text variant="callout" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { height: 32, paddingHorizontal: 10, borderRadius: 16, justifyContent: 'center' },
});
