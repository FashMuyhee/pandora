import type { StorageVolumeInfo } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { openEjectSettings } from '@/features/access/utils/volumes';
import { formatBytes } from '@/lib/format';
import { openFolder } from '@/lib/navigation';
import { useTheme } from '@/theme';

/**
 * Compact card for a removable volume (SD card, USB drive) with a usage meter; opens its root.
 * The eject button opens the system Storage settings, where the drive can be ejected safely.
 */
export function VolumeCard({ volume }: { volume: StorageVolumeInfo }) {
  const theme = useTheme();
  const used = Math.max(volume.totalBytes - volume.freeBytes, 0);
  // A drive that is still mounting can report 0 bytes in total.
  const fill = volume.totalBytes > 0 ? Math.min((used / volume.totalBytes) * 100, 100) : 0;
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${volume.label}, ${formatBytes(used)} of ${formatBytes(volume.totalBytes)} used`}
      onPress={() => openFolder(volume.path)}
      style={[styles.card, { borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
    >
      <Icon name="sdCard" size={18} color={theme.colors.textSecondary} />
      <Text variant="body" numberOfLines={1} style={styles.name}>
        {volume.label}
      </Text>
      <View style={[styles.meter, { backgroundColor: theme.colors.category.free }]}>
        <View style={[styles.fill, { width: `${fill}%`, backgroundColor: theme.colors.accent }]} />
      </View>
      <Text variant="mono" tone="secondary">
        {Math.round(used / 1e9)}/{Math.round(volume.totalBytes / 1e9)} GB
      </Text>
      {volume.isRemovable && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Eject ${volume.label}`}
          accessibilityHint="Opens Storage settings to eject it safely"
          hitSlop={8}
          onPress={openEjectSettings}
          style={({ pressed }) => [styles.eject, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}
        >
          <Icon name="eject" size={16} color={theme.colors.text} />
        </Pressable>
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingLeft: 14, paddingRight: 8, borderWidth: 1 },
  name: { flex: 1, fontSize: 14 },
  meter: { width: 64, height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4 },
  eject: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
