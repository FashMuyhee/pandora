import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { UsageType } from '../constants';
import { typeColor } from '../utils/colors';

/** Props for `UsageLegend`. */
export interface UsageLegendProps {
  rows: { type: UsageType; label: string; bytes: number }[];
}

/** Two-column legend of bytes per type for the current level. */
export function UsageLegend({ rows }: UsageLegendProps) {
  const theme = useTheme();
  return (
    <View accessibilityLabel="Legend" style={styles.grid}>
      {rows.map((r) => (
        <View key={r.type} accessible accessibilityLabel={`${r.label}, ${formatBytes(r.bytes)}`} style={styles.item}>
          <View style={[styles.dot, { backgroundColor: typeColor(r.type, theme.colors.category) }]} />
          <Text variant="subhead" tone="secondary" style={styles.label} numberOfLines={1}>
            {r.label}
          </Text>
          <Text variant="mono">{formatBytes(r.bytes)}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 8 },
  item: { width: '46%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  label: { flex: 1 },
});
