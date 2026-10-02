import { Image } from 'expo-image';
import type { IncomingItem } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { kindIcon, kindOf } from '@/lib/files';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** A shared file: thumbnail for pictures, else its kind icon, with name and size. */
export const IncomingRow = memo(function IncomingRow({ item }: { item: IncomingItem }) {
  const theme = useTheme();
  const kind = kindOf({ name: item.name, kind: 'file' });
  const tone = theme.colors.kinds[kind];
  return (
    <View accessible accessibilityLabel={`${item.name}${item.size >= 0 ? `, ${formatBytes(item.size)}` : ''}`} style={styles.row}>
      {kind === 'image' ? (
        <Image source={{ uri: item.uri }} recyclingKey={item.uri} contentFit="cover" style={styles.thumb} />
      ) : (
        <IconWell icon={kindIcon[kind]} size={42} radius={12} background={tone.bg} color={tone.fg} iconSize={20} />
      )}
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {item.name}
        </Text>
        <Text variant="mono" tone="tertiary">
          {item.size >= 0 ? formatBytes(item.size) : item.mimeType}
        </Text>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { height: 62, flexDirection: 'row', alignItems: 'center', gap: 14 },
  thumb: { width: 42, height: 42, borderRadius: 12 },
  text: { flex: 1, minWidth: 0, gap: 3 },
});
