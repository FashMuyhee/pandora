import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

import type { TreeRow } from '../utils/tree';

/** Indent per tree level, in px. */
const INDENT = 18;
/** Height of one tree row, in px (used to scroll a row into view). */
export const TREE_ROW_HEIGHT = 46;

/** Props for `FolderTreeRow`. */
export interface FolderTreeRowProps {
  row: TreeRow;
  selected: boolean;
  onToggle: (path: string) => void;
  onSelect: (path: string) => void;
}

/** A folder in the picker tree: expand chevron, name, item count and a check when chosen. */
export const FolderTreeRow = memo(function FolderTreeRow({ row, selected, onToggle, onSelect }: FolderTreeRowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.row, { paddingLeft: row.depth * INDENT, backgroundColor: selected ? theme.colors.accentSoft : 'transparent' }]}>
      {row.expandable ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${row.expanded ? 'Collapse' : 'Expand'} ${row.name}`}
          accessibilityState={{ expanded: row.expanded }}
          onPress={() => onToggle(row.path)}
          style={styles.chevron}
        >
          <View style={{ transform: [{ rotate: row.expanded ? '90deg' : '0deg' }] }}>
            <Icon name="chevronRight" size={16} color={theme.colors.textTertiary} strokeWidth={2} />
          </View>
        </Pressable>
      ) : (
        <View style={styles.chevron} />
      )}
      <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={() => onSelect(row.path)} style={styles.pick}>
        <Icon name="folder" size={20} color={theme.colors.kinds.folder.fg} />
        <Text variant="body" numberOfLines={1} style={[styles.name, selected && { fontFamily: theme.type.label.fontFamily }]}>
          {row.name}
        </Text>
        {row.count >= 0 && (
          <Text variant="mono" tone="tertiary" style={styles.count}>
            {formatCount(row.count)}
          </Text>
        )}
        {selected && <Icon name="check" size={16} color={theme.colors.accent} strokeWidth={2.4} />}
      </Pressable>
    </View>
  );
});

const styles = StyleSheet.create({
  row: { height: TREE_ROW_HEIGHT, borderRadius: 14, flexDirection: 'row', alignItems: 'center' },
  chevron: { width: 32, height: 44, alignItems: 'center', justifyContent: 'center' },
  pick: { flex: 1, minWidth: 0, height: 44, flexDirection: 'row', alignItems: 'center', gap: 10, paddingRight: 12 },
  name: { flex: 1 },
  count: { fontSize: 11 },
});
