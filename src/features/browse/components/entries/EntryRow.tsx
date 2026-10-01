import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { entryMeta } from '@/lib/files';
import { useTheme } from '@/theme';

import { arriveAnimation } from './arrive';
import { EntryThumb } from './EntryThumb';
import type { EntryItemProps } from './types';

/** List layout row: 62 px (48 px when compact) with thumb, name and meta line. */
export const EntryRow = memo(function EntryRow({ entry, path, onOpen, onLongPress, arriveIndex }: EntryItemProps) {
  const theme = useTheme();
  const compact = theme.density === 'compact';
  const meta = entryMeta(entry);
  return (
    <Animated.View entering={arriveAnimation(arriveIndex, theme)}>
      <Touchable
        accessibilityRole="button"
        accessibilityLabel={`${entry.name}, ${meta}`}
        accessibilityHint={entry.kind === 'directory' ? 'Opens the folder' : undefined}
        onPress={() => onOpen(entry)}
        onLongPress={onLongPress && (() => onLongPress(entry))}
        style={[styles.row, { height: compact ? 48 : 62 }]}
      >
        <EntryThumb entry={entry} path={path} size={compact ? 34 : 42} />
        <View style={[styles.text, { borderBottomColor: theme.colors.separator }]}>
          <Text variant="body" numberOfLines={1}>
            {entry.name}
          </Text>
          <Text variant="caption" tone="tertiary" tabular numberOfLines={1}>
            {meta}
          </Text>
        </View>
      </Touchable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  row: { marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: 1 },
});
