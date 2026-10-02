import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { SelectCheck } from '@/features/browse/components/selection/SelectCheck';
import { kindIcon } from '@/lib/files';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

import type { ArchiveNode } from '../types';

/** Props for `ArchiveEntryRow`. */
export interface ArchiveEntryRowProps {
  node: ArchiveNode;
  selected: boolean;
  /** Folders: open them. Files: same as `onToggle`. */
  onOpen: (node: ArchiveNode) => void;
  onToggle: (path: string) => void;
}

/** "4.2 MB · packed 4.0 MB" for files, "8 items · 386 MB" for folders. */
function meta(node: ArchiveNode): string {
  if (node.isDirectory) return `${plural(node.children, 'item')} · ${formatBytes(node.size)}`;
  return node.packedSize > 0 && node.packedSize < node.size ? `${formatBytes(node.size)} · packed ${formatBytes(node.packedSize)}` : formatBytes(node.size);
}

/** A file or folder inside an archive, with a selection circle (ArchiveBrowser artboard). */
export const ArchiveEntryRow = memo(function ArchiveEntryRow({ node, selected, onOpen, onToggle }: ArchiveEntryRowProps) {
  const theme = useTheme();
  const tone = theme.colors.kinds[node.kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${node.name}, ${meta(node)}${node.isDirectory ? ', folder' : ''}`}
      accessibilityState={{ selected }}
      onPress={() => (node.isDirectory ? onOpen(node) : onToggle(node.path))}
      onLongPress={() => onToggle(node.path)}
      style={({ pressed }) => [styles.row, { backgroundColor: selected ? theme.colors.accentSoft : pressed ? theme.colors.pressed : 'transparent' }]}
    >
      <IconWell icon={kindIcon[node.kind]} size={42} radius={12} background={tone.bg} color={tone.fg} iconSize={20} />
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {node.name}
        </Text>
        <Text variant="mono" tone="tertiary" numberOfLines={1}>
          {meta(node)}
        </Text>
      </View>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: selected }} accessibilityLabel={`Select ${node.name}`} hitSlop={10} onPress={() => onToggle(node.path)}>
        <SelectCheck selected={selected} />
      </Pressable>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { height: 62, paddingHorizontal: 8, borderRadius: 12, flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, minWidth: 0, gap: 3 },
});
