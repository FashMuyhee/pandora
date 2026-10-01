import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { ValidationHint } from '@/components/ui/ValidationHint';
import { joinPath } from '@/lib/files';
import { useTheme } from '@/theme';

import type { BatchItem } from '../../../utils/batchPattern';
import type { NameCheck } from '../../../utils/validateName';
import { EntryThumb } from '../../entries/EntryThumb';

/** Props for `RenamePreview`. */
export interface RenamePreviewProps {
  items: BatchItem[];
  check: NameCheck;
  folderPath: string;
  /** Rows to show before collapsing into "+ N more" (default 4). */
  max?: number;
}

/** "Preview" heading with the batch verdict, and before → after rows (clashes in red). */
export function RenamePreview({ items, check, folderPath, max = 4 }: RenamePreviewProps) {
  const theme = useTheme();
  const shown = items.slice(0, max);
  const more = items.length - shown.length;
  return (
    <View style={styles.root}>
      <View style={styles.heading}>
        <Text variant="body" style={{ fontFamily: theme.type.label.fontFamily }}>
          Preview
        </Text>
        <View style={styles.verdict}>
          <ValidationHint tone={check.tone} message={check.message} />
        </View>
      </View>
      <Group bordered={false} style={styles.list}>
        {shown.map((it, i) => (
          <View key={it.before} style={[styles.row, { borderBottomWidth: i === shown.length - 1 ? 0 : 1, borderBottomColor: theme.colors.separator }]}>
            <EntryThumb entry={it.entry} path={joinPath(folderPath, it.before)} size={34} radius={9} />
            <View style={styles.names}>
              <Text variant="mono" tone="tertiary" numberOfLines={1} style={styles.before}>
                {it.before}
              </Text>
              <Text variant="mono" numberOfLines={1} color={it.clash ? theme.colors.danger : undefined} style={styles.after}>
                <Text variant="mono" color={theme.colors.accent}>
                  →{' '}
                </Text>
                {it.after}
              </Text>
            </View>
          </View>
        ))}
      </Group>
      {more > 0 && (
        <Text variant="caption" tone="tertiary" style={styles.more}>
          + {more} more, same pattern
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  verdict: { flex: 1, alignItems: 'flex-end' },
  list: { paddingHorizontal: 14, paddingVertical: 4 },
  row: { height: 48, flexDirection: 'row', alignItems: 'center', gap: 12 },
  names: { flex: 1, minWidth: 0, gap: 2 },
  before: { fontSize: 11 },
  after: { fontSize: 14, lineHeight: 18 },
  more: { textAlign: 'center' },
});
