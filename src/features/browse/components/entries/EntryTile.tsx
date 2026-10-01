import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { entryMeta } from '@/lib/files';
import { useTheme } from '@/theme';

import { useEntryPreview } from '../../hooks/useEntryPreview';
import { arriveAnimation } from './arrive';
import { EntryThumb } from './EntryThumb';
import { MediaPreview } from './MediaPreview';
import type { EntryItemProps } from './types';

/** Props for `EntryTile`. */
export interface EntryTileProps extends EntryItemProps {
  /** Gallery layout (2 columns, larger icons) instead of grid (3 columns). */
  gallery?: boolean;
}

/** Grid / Gallery tile: square preview well over the name and meta line. */
export const EntryTile = memo(function EntryTile({ entry, path, onOpen, onLongPress, arriveIndex, gallery }: EntryTileProps) {
  const theme = useTheme();
  const { show, video, uri, fail } = useEntryPreview(entry, path);
  const meta = entryMeta(entry);
  return (
    <Animated.View style={styles.flex} entering={arriveAnimation(arriveIndex, theme)}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${meta}`}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={styles.tile}
      >
        <View style={[styles.well, { backgroundColor: theme.colors.surface }]}>
          {show ? (
            <MediaPreview uri={uri} video={video} badge={gallery ? 44 : 34} onError={fail} />
          ) : (
            <EntryThumb entry={entry} path={path} size={gallery ? 72 : 52} radius={gallery ? 20 : 16} />
          )}
        </View>
        <View style={styles.text}>
          <Text variant="callout" numberOfLines={1}>
            {entry.name}
          </Text>
          <Text variant="micro" tone="tertiary" numberOfLines={1} tabular>
            {meta}
          </Text>
        </View>
      </Touchable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  flex: { flex: 1 },
  tile: { borderRadius: 18, padding: 6, gap: 8 },
  well: { aspectRatio: 1, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  text: { gap: 1, paddingHorizontal: 2 },
});
