import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { entryMeta } from '@/lib/files';
import { useTheme } from '@/theme';

import { useEntryPreview } from '../../hooks/useEntryPreview';
import { SelectCheck } from '../selection/SelectCheck';
import { arriveAnimation } from './arrive';
import { EntryThumb } from './EntryThumb';
import { MediaPreview } from './MediaPreview';
import type { EntryItemProps } from './types';

/** Selected tiles shrink inside an accent frame (Selection artboard: 9 px inset on 126 px). */
const SELECTED_SCALE = 0.86;

/** Props for `EntryTile`. */
export interface EntryTileProps extends EntryItemProps {
  /** Gallery layout (2 columns, larger icons) instead of grid (3 columns). */
  gallery?: boolean;
}

/**
 * Grid / Gallery tile: square preview well over the name and meta line. When selected the
 * preview springs inward inside an accent frame and a check badge appears (Selection artboard).
 */
export const EntryTile = memo(function EntryTile({ entry, path, onOpen, onLongPress, arriveIndex, gallery, selecting, selected }: EntryTileProps) {
  const theme = useTheme();
  const { show, video, uri, fail } = useEntryPreview(entry, path);
  const meta = entryMeta(entry);
  const inset = useAnimatedStyle(() => {
    const scale = selected ? SELECTED_SCALE : 1;
    return { transform: [{ scale: theme.reduceMotion ? scale : withSpring(scale, theme.springs.bouncy) }] };
  }, [selected, theme.reduceMotion]);

  return (
    <Animated.View style={styles.flex} entering={arriveAnimation(arriveIndex, theme)}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${meta}`}
        accessibilityState={selecting ? { selected: !!selected } : undefined}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={styles.tile}
      >
        <View style={[styles.well, { backgroundColor: selected ? theme.colors.accentSoft : theme.colors.surface }]}>
          <Animated.View style={[styles.content, { backgroundColor: show ? theme.colors.surface : 'transparent' }, inset]}>
            {show ? (
              <MediaPreview uri={uri} video={video} badge={gallery ? 44 : 34} onError={fail} />
            ) : (
              <EntryThumb entry={entry} path={path} size={gallery ? 72 : 52} radius={gallery ? 20 : 16} />
            )}
          </Animated.View>
          {selecting && <SelectCheck selected={!!selected} variant={show ? 'overlay' : 'plain'} style={styles.check} />}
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
  well: { aspectRatio: 1, borderRadius: 16, overflow: 'hidden' },
  content: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  check: { position: 'absolute', left: 8, top: 8 },
  // Fixed height: tall glyphs (emoji) must not make one tile taller than its row, or the grid
  // drifts out of line after the folder's contents change.
  text: { height: 34, gap: 1, paddingHorizontal: 2, overflow: 'hidden' },
});
