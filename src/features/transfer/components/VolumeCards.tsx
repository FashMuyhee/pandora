import type { StorageVolumeInfo } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { volumeShortName } from '@/features/access/utils/volumes';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `VolumeCards`. */
export interface VolumeCardsProps {
  volumes: StorageVolumeInfo[];
  /** Root of the volume whose tree is shown. */
  selected: string | null;
  onSelect: (root: string) => void;
}

/** One card per storage volume (Internal, SD card) with a usage bar and free space. */
export function VolumeCards({ volumes, selected, onSelect }: VolumeCardsProps) {
  const theme = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.row}>
      {volumes.map((v) => {
        const on = v.path === selected;
        const used = v.totalBytes > 0 ? (v.totalBytes - v.freeBytes) / v.totalBytes : 0;
        const tint = on ? theme.colors.accent : theme.colors.textSecondary;
        return (
          <Pressable
            key={v.path}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onSelect(v.path)}
            style={[styles.card, { backgroundColor: on ? theme.colors.accentSoft : theme.colors.surface, borderColor: on ? theme.colors.accent : theme.colors.border }]}
          >
            <View style={styles.title}>
              <Icon name={v.isPrimary ? 'home' : 'sdCard'} size={16} color={tint} />
              <Text variant="label">{volumeShortName(v)}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}>
              <View style={[styles.fill, { width: `${Math.round(used * 100)}%`, backgroundColor: tint }]} />
            </View>
            <Text variant="mono" tone="secondary" style={styles.free}>
              {formatBytes(v.freeBytes)} free
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  card: { flex: 1, paddingVertical: 12, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, gap: 8 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: 4, borderRadius: 2 },
  free: { fontSize: 11 },
});
