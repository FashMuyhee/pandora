import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { TagDots } from '@/features/tags/components/TagDots';
import { entryMeta } from '@/lib/files';
import { useTheme } from '@/theme';

import { SelectCheck } from '../selection/SelectCheck';
import { arriveAnimation } from './arrive';
import { EntryThumb } from './EntryThumb';
import type { EntryItemProps } from './types';

/**
 * List layout row: 62 px (48 px when compact) with thumb, name and meta line. In selection mode
 * it shows a trailing selection circle and an accent background when selected.
 */
export const EntryRow = memo(function EntryRow({ entry, path, onOpen, onLongPress, arriveIndex, selecting, selected }: EntryItemProps) {
  const theme = useTheme();
  const compact = theme.density === 'compact';
  const meta = entryMeta(entry);
  return (
    <Animated.View entering={arriveAnimation(arriveIndex, theme)}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${meta}`}
        accessibilityState={selecting ? { selected: !!selected } : undefined}
        accessibilityHint={selecting ? 'Toggles selection' : entry.kind === 'directory' ? 'Opens the folder' : undefined}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={[styles.row, { height: compact ? 48 : 62, backgroundColor: selected ? theme.colors.accentSoft : 'transparent' }]}
      >
        <EntryThumb entry={entry} path={path} size={compact ? 34 : 42} />
        <View style={[styles.text, { borderBottomColor: selected ? 'transparent' : theme.colors.separator }]}>
          <Text variant="body" numberOfLines={1}>
            {entry.name}
          </Text>
          <Text variant="caption" tone="tertiary" tabular numberOfLines={1}>
            {meta}
          </Text>
        </View>
        <TagDots path={path} />
        {selecting && <SelectCheck selected={!!selected} />}
      </Touchable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: { marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: 1 },
});
