import type { CategoryScan } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { StorageBar } from '@/features/home/components/StorageBar';
import { StorageLegend } from '@/features/home/components/StorageLegend';
import { buildSegments } from '@/features/storage/utils/segments';
import { formatBytes, splitBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `AnalyzerStorage`. */
export interface AnalyzerStorageProps {
  used: number;
  free: number;
  total: number;
  scan: CategoryScan | null;
}

/** Used / free figure and the category bar, as on Home. */
export function AnalyzerStorage({ used, free, total, scan }: AnalyzerStorageProps) {
  const theme = useTheme();
  const parts = splitBytes(used);
  const segments = buildSegments(scan, used, theme.colors.category);
  return (
    <View style={styles.root}>
      <View style={styles.figure}>
        <Text variant="display" tabular>
          {parts.value}
        </Text>
        <Text variant="body" tone="secondary" style={styles.unit}>
          {parts.unit} used of {formatBytes(total)} · {formatBytes(free)} free
        </Text>
      </View>
      <StorageBar segments={segments} free={free} total={total} />
      {scan && <StorageLegend segments={segments} />}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' },
  unit: { marginBottom: 6 },
});
