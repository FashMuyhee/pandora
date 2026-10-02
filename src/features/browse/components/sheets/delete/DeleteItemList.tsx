import type { FileEntry } from 'pandora-core';
import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { PathOf } from '../../../types';
import { EntryThumb } from '../../entries/EntryThumb';

/** Props for `DeleteItemList`. */
export interface DeleteItemListProps {
  entries: FileEntry[];
  /** Where each entry lives (for thumbnails). */
  pathOf: PathOf;
  /** Rows before "+ N more" (default 3). */
  max?: number;
}

/** What is about to be deleted: thumb, name and size per item, with a "+ N more" line. */
export function DeleteItemList({ entries, pathOf, max = 3 }: DeleteItemListProps) {
  const theme = useTheme();
  const shown = entries.slice(0, max);
  const more = entries.length - shown.length;
  return (
    <Group bordered={false} style={styles.list} >
      {shown.map((e, i) => (
        <View
          key={e.name}
          style={[styles.row, { borderBottomWidth: i === shown.length - 1 && !more ? 0 : 1, borderBottomColor: theme.colors.separator }]}
        >
          <EntryThumb entry={e} path={pathOf(e)} size={38} radius={11} />
          <Text variant="body" numberOfLines={1} style={styles.name}>
            {e.name}
          </Text>
          {e.kind === 'file' && (
            <Text variant="mono" tone="secondary">
              {formatBytes(e.size)}
            </Text>
          )}
        </View>
      ))}
      {more > 0 && (
        <Text variant="caption" tone="tertiary" style={styles.more}>
          + {more} more
        </Text>
      )}
    </Group>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 14, paddingVertical: 4 },
  row: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  name: { flex: 1, minWidth: 0 },
  more: { paddingVertical: 10 },
});
