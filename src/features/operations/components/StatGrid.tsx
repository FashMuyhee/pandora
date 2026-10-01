import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** One labelled figure. */
export interface Stat {
  label: string;
  value: string;
  /** Overrides the value colour. */
  color?: string;
}

/** Props for `StatGrid`. */
export interface StatGridProps {
  stats: Stat[];
}

/** Row of small labels over mono figures ("Speed 38.2 MB/s"). */
export function StatGrid({ stats }: StatGridProps) {
  const theme = useTheme();
  return (
    <View style={styles.grid}>
      {stats.map((s) => (
        <View key={s.label} style={styles.cell}>
          <Text variant="micro" tone="tertiary" style={{ fontFamily: theme.type.caption.fontFamily }}>
            {s.label}
          </Text>
          <Text variant="mono" color={s.color} numberOfLines={1} style={styles.value}>
            {s.value}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: 8 },
  cell: { flex: 1, minWidth: 0, gap: 2 },
  value: { fontSize: 15, lineHeight: 20 },
});
