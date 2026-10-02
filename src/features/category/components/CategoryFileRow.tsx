import type { FileEntry } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { primaryRoot } from '@/features/access/utils/volumes';
import { EntryThumb } from '@/features/browse/components/entries/EntryThumb';
import { SelectCheck } from '@/features/browse/components/selection/SelectCheck';
import { TagDots } from '@/features/tags/components/TagDots';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { CategoryItem } from '../types';
import { friendlyLocation } from '../utils/sources';

/** Props for `CategoryFileRow`. */
export interface CategoryFileRowProps {
  item: CategoryItem;
  /** Stable handlers shared by every row (keyed by entry, like folder rows). */
  onOpen: (entry: FileEntry) => void;
  onLongPress: (entry: FileEntry) => void;
  selecting: boolean;
  selected: boolean;
}

/** List row: thumb, name, and the folder it lives in with its size. Long-press selects. */
export const CategoryFileRow = memo(function CategoryFileRow({ item, onOpen, onLongPress, selecting, selected }: CategoryFileRowProps) {
  const theme = useTheme();
  const { entry } = item.hit;
  const where = friendlyLocation(item.hit.parentPath, primaryRoot());
  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${entry.name}, in ${where}`}
      accessibilityState={selecting ? { selected } : undefined}
      accessibilityHint={selecting ? 'Toggles selection' : undefined}
      onPress={() => onOpen(entry)}
      onLongPress={() => onLongPress(entry)}
      style={[styles.row, { backgroundColor: selected ? theme.colors.accentSoft : 'transparent' }]}
    >
      <EntryThumb entry={entry} path={item.path} />
      <View style={[styles.text, { borderBottomColor: selected ? 'transparent' : theme.colors.separator }]}>
        <Text variant="body" numberOfLines={1}>
          {entry.name}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {where} · {formatBytes(entry.size)}
        </Text>
      </View>
      <TagDots path={item.path} />
      {selecting && <SelectCheck selected={selected} />}
    </Touchable>
  );
});

const styles = StyleSheet.create({
  row: { height: 62, marginHorizontal: -8, paddingHorizontal: 8, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3, alignSelf: 'stretch', justifyContent: 'center', borderBottomWidth: 1 },
});
