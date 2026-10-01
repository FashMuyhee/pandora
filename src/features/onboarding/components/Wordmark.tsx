import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Large Pandora logo + name on the Welcome screen. */
export function Wordmark() {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <IconWell
        icon="logo"
        size={44}
        radius={14}
        iconSize={26}
        strokeWidth={2.2}
        background={theme.colors.accent}
        color={theme.isDark ? theme.colors.onPrimary : '#FFFFFF'}
        style={{ boxShadow: `0 12px 28px ${theme.colors.accent}59` }}
      />
      <Text variant="display" style={styles.name} accessibilityRole="header">
        Pandora
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { fontSize: 44, lineHeight: 48, letterSpacing: -2 },
});
