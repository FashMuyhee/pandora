import { Image } from 'expo-image';
import type { VaultItem } from 'pandora-core';
import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { PlayBadge } from '@/components/ui/PlayBadge';
import { Text } from '@/components/ui/Text';
import { SelectCheck } from '@/features/browse/components/selection/SelectCheck';
import { kindIcon } from '@/lib/files';
import { useTheme } from '@/theme';

import { vaultKind } from '../utils/vaultItems';

/** Props for `VaultTile`. */
export interface VaultTileProps {
  item: VaultItem;
  size: number;
  selected: boolean;
  /** Some item is selected: every tile shows its check circle. */
  selecting: boolean;
  onPress: (item: VaultItem) => void;
  onLongPress: (item: VaultItem) => void;
}

/** A square in the vault grid: decrypted thumbnail (or kind icon and name), with selection. */
export const VaultTile = memo(function VaultTile({ item, size, selected, selecting, onPress, onLongPress }: VaultTileProps) {
  const theme = useTheme();
  const kind = vaultKind(item);
  const tone = theme.colors.kinds[kind];
  const inset = selected ? 8 : 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={item.name}
      onPress={() => onPress(item)}
      onLongPress={() => onLongPress(item)}
      style={[styles.tile, { width: size, height: size, backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surface }]}
    >
      <View style={[styles.inner, { margin: inset, borderRadius: selected ? 14 : 4, backgroundColor: tone.bg }]}>
        {item.thumbPath ? (
          <Image source={{ uri: `file://${item.thumbPath}` }} recyclingKey={item.id} contentFit="cover" style={styles.fill} />
        ) : (
          <View style={styles.doc}>
            <IconWell icon={kindIcon[kind]} size={40} radius={12} background="transparent" color={tone.fg} />
            <Text variant="micro" tone="secondary" numberOfLines={2} style={styles.name}>
              {item.name}
            </Text>
          </View>
        )}
        {kind === 'video' && <PlayBadge size={28} style={styles.play} />}
      </View>
      {(selecting || selected) && <SelectCheck selected={selected} variant="overlay" style={styles.check} />}
    </Pressable>
  );
});

const styles = StyleSheet.create({
  tile: { borderRadius: 4, overflow: 'hidden' },
  inner: { flex: 1, overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  doc: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, padding: 8 },
  name: { textAlign: 'center' },
  play: { position: 'absolute', alignSelf: 'center', top: '50%', marginTop: -14 },
  check: { position: 'absolute', top: 8, right: 8 },
});
