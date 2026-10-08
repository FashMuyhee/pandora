import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ViewerLoading`. */
export interface ViewerLoadingProps {
  /** What is happening, e.g. "Opening PDF…". */
  label: string;
}

/** Centred spinner while a viewer opens its file (large PDFs take a moment to measure every page). */
export function ViewerLoading({ label }: ViewerLoadingProps) {
  const theme = useTheme();
  return (
    <View style={styles.box} accessibilityRole="progressbar" accessibilityLabel={label}>
      <ActivityIndicator size="large" color={theme.colors.accent} />
      <Text variant="subhead" tone="secondary">
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32 },
});
