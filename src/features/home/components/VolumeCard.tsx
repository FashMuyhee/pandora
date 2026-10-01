import type { StorageVolumeInfo } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { formatBytes } from '@/lib/format';
import { openFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

/** Compact card for a removable volume (SD card, USB) with a usage meter; opens its root. */
export function VolumeCard({ volume }: { volume: StorageVolumeInfo }) {
  const theme = useTheme();
  const used = volume.totalBytes - volume.freeBytes;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${volume.label}, ${formatBytes(used)} of ${formatBytes(volume.totalBytes)} used`}
      onPress={() => openFolder(volume.path)}
      style={[styles.card, { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      <Icon name="sdCard" size={18} color={theme.colors.textSecondary} />
      <Text variant="body" style={styles.name}>
        {volume.isRemovable ? 'SD card' : volume.label}
      </Text>
      <View style={[styles.meter, { backgroundColor: theme.colors.category.free }]}>
        <View style={[styles.fill, { width: `${(used / volume.totalBytes) * 100}%`, backgroundColor: theme.colors.accent }]} />
      </View>
      <Text variant="mono" tone="secondary">
        {Math.round(used / 1e9)}/{Math.round(volume.totalBytes / 1e9)} GB
      </Text>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, borderWidth: 1 },
  name: { flex: 1, fontSize: 14 },
  meter: { width: 72, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4 },
});
