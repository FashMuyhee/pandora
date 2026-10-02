import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { IconWell } from '@/components/ui/IconWell';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { useStorageScan } from '@/features/storage/hooks/useStorageScan';
import { buildSegments } from '@/features/storage/utils/segments';
import { formatBytes, formatCount, timeAgo } from '@/lib/format';
import { openAnalyzer } from '@/lib/navigation';
import { useTheme } from '@/theme';

import { MiniTreemap } from './MiniTreemap';

/** Storage analyzer teaser: scan status, mini treemap and used/total figure; opens the analyzer. */
export function StorageAnalyzerCard() {
  const theme = useTheme();
  const { primary, used, scan, scannedAt, scanning } = useStorageScan();
  const segments = buildSegments(scan, used, theme.colors.category).sort((x, y) => y.bytes - x.bytes);
  const total = primary ? formatBytes(primary.totalBytes) : undefined;
  const status =
    scanning && !scan ? 'Scanning…' : scan && scannedAt ? `Scanned ${timeAgo(scannedAt)} · ${formatCount(scan.totalFiles)} files` : 'Needs All files access';

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`Storage analyzer. ${formatBytes(used)} used of ${total ?? 'unknown'}.`}
      onPress={openAnalyzer}
      style={{ borderRadius: theme.radius.card }}
    >
      <Group style={styles.card}>
        <View style={styles.header}>
          <IconWell icon="analyzer" size={40} radius={12} iconSize={20} background={theme.colors.surfaceRaised} color={theme.colors.text} />
          <View style={styles.titles}>
            <Text variant="headline">Storage analyzer</Text>
            <Text variant="caption" tone="tertiary" tabular>
              {status}
            </Text>
          </View>
          <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
        </View>
        <MiniTreemap segments={segments} />
        <View style={styles.figure}>
          <Text variant="mono" style={styles.used}>
            {formatBytes(used)}
          </Text>
          <Text variant="subhead" tone="secondary">
            used of {total ?? '—'}
          </Text>
        </View>
      </Group>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titles: { flex: 1, gap: 2 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  used: { fontSize: 20, lineHeight: 24 },
});
