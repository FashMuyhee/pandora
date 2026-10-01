import { router } from 'expo-router';
import type { CategoryScan, StorageVolumeInfo } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { buildSegments } from '@/features/storage/utils/segments';
import { formatBytes, splitBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { StorageBar } from './StorageBar';
import { StorageLegend } from './StorageLegend';
import { VolumeCard } from './VolumeCard';

/** Props for `StorageSummary`. */
export interface StorageSummaryProps {
  primary: StorageVolumeInfo | undefined;
  used: number;
  removable: StorageVolumeInfo[];
  scan: CategoryScan | null;
  scanning: boolean;
}

/** Home storage block: big used figure, category bar, free space line, legend and other volumes. */
export function StorageSummary({ primary, used, removable, scan, scanning }: StorageSummaryProps) {
  const theme = useTheme();
  const total = primary?.totalBytes ?? 0;
  const free = primary?.freeBytes ?? 0;
  const usedParts = splitBytes(used);
  const segments = buildSegments(scan, used, theme.colors.category);

  return (
    <View style={styles.root}>
      <Text variant="subhead" tone="secondary" style={styles.label}>
        Internal storage
      </Text>
      <View style={styles.figure}>
        <Text variant="display" tabular>
          {usedParts.value}
        </Text>
        <Text variant="body" tone="secondary" style={styles.unit}>
          {usedParts.unit} of {formatBytes(total)}
        </Text>
      </View>
      <StorageBar segments={segments} free={free} total={total} />
      <View style={styles.freeRow}>
        <Text variant="caption" tone="secondary">
          {formatBytes(free)} free{scanning ? ' · scanning…' : ''}
        </Text>
        <Touchable accessibilityRole="link" onPress={() => router.navigate('/clean')} hitSlop={10} style={styles.link}>
          <Text variant="caption" color={theme.colors.accent} style={{ fontFamily: theme.type.callout.fontFamily }}>
            Free up space
          </Text>
        </Touchable>
      </View>
      {scan && <StorageLegend segments={segments} />}
      {removable.map((v) => (
        <VolumeCard key={v.path} volume={v} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 14 },
  label: { letterSpacing: 0.2 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 10 },
  unit: { fontSize: 17 },
  freeRow: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { borderRadius: 6 },
});
