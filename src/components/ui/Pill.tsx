import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

/** Props for `Pill`. */
export interface PillProps {
  label: string;
  /** Raised background with tertiary text, for pills sitting on a surface card. */
  subtle?: boolean;
}

/** Small 22 px status pill, e.g. "Soon" on features that aren't built yet. */
export function Pill({ label, subtle }: PillProps) {
  const theme = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: subtle ? theme.colors.surfaceRaised : theme.colors.control }]}>
      <Text variant="micro" tone={subtle ? 'tertiary' : 'secondary'}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { height: 22, paddingHorizontal: 8, borderRadius: 11, justifyContent: 'center' },
});
