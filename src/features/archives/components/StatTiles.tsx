import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `StatTiles`. */
export interface StatTilesProps {
  stats: { label: string; value: number }[];
}

/** Row of equal tiles with a mono figure over a label ("1,286 entries"). */
export function StatTiles({ stats }: StatTilesProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {stats.map((s) => (
        <View key={s.label} accessible accessibilityLabel={`${formatCount(s.value)} ${s.label}`} style={[styles.tile, { backgroundColor: theme.colors.surface }]}>
          <Text variant="mono" style={styles.value}>
            {formatCount(s.value)}
          </Text>
          <Text variant="caption" tone="tertiary">
            {s.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  tile: { flex: 1, padding: 12, borderRadius: 16, gap: 2 },
  value: { fontSize: 17, lineHeight: 22 },
});
