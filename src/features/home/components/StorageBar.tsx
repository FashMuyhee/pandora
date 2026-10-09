import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Touchable } from '@/components/ui/Touchable';
import type { Segment } from '@/features/storage/types';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Every slice keeps a sliver of width so tiny categories stay visible. */
const MIN_FLEX = 0.006;

/** Props for `StorageBar`. */
export interface StorageBarProps {
  segments: Segment[];
  free: number;
  total: number;
}

/** Thin segmented bar of used space per category plus free space; opens Tools when tapped. */
export function StorageBar({ segments, free, total }: StorageBarProps) {
  const theme = useTheme();
  // Before the volume is known `total` is 0; a NaN flex would break the row.
  const share = (bytes: number) => Math.max(total > 0 ? bytes / total : 0, MIN_FLEX);
  const label = `Storage breakdown: ${segments.map((s) => `${s.label} ${formatBytes(s.bytes)}`).join(', ')}, ${formatBytes(free)} free`;
  return (
    <Touchable accessibilityRole="button" accessibilityLabel={label} onPress={() => router.push('/tools')} style={styles.bar}>
      {segments.map((s) => (
        <View key={s.key} style={[styles.slice, { flex: share(s.bytes), backgroundColor: s.color }]} />
      ))}
      <View style={[styles.slice, { flex: share(free), backgroundColor: theme.colors.category.free }]} />
    </Touchable>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: 3, height: 6, borderRadius: 3 },
  slice: { borderRadius: 3 },
});
