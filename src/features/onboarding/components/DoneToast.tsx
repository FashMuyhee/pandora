import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Static mock of a "finished" notification under the progress one. */
export function DoneToast() {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          boxShadow: theme.isDark ? '0 12px 28px rgba(0,0,0,0.4)' : '0 12px 28px rgba(10,10,12,0.08)',
        },
      ]}
    >
      <IconWell icon="check" size={32} radius={16} iconSize={16} strokeWidth={2.6} background={theme.colors.successSoft} color={theme.colors.success} />
      <View style={styles.text}>
        <Text variant="label">Moved 3 items to Backups</Text>
        <Text variant="mono" tone="tertiary">
          11.4 MB · 09:42
        </Text>
      </View>
      <Text variant="callout" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
        Open
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 16,
    right: 16,
    top: 214,
    borderWidth: 1,
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1, gap: 1 },
});
