import { StyleSheet, View } from 'react-native';

import { StatusDot } from '@/components/ui/StatusDot';
import { Text } from '@/components/ui/Text';
import type { Segment } from '@/features/storage/types';
import { formatBytes } from '@/lib/format';

/** Wrapping legend under the storage bar: a coloured dot, label and size per segment. */
export function StorageLegend({ segments }: { segments: Segment[] }) {
  return (
    <View style={styles.row}>
      {segments.map((s) => (
        <View key={s.key} style={styles.item}>
          <StatusDot color={s.color} />
          <Text variant="caption" tone="tertiary">
            {s.label} {formatBytes(s.bytes)}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
