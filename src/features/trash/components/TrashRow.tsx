import type { FileEntry } from 'pandora-core';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { EntryThumb } from '@/features/browse/components/entries/EntryThumb';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { TRASH_DIR } from '../constants';
import type { TrashItem } from '../types';
import { countdown, deletedWhen, fromFolder } from '../utils/trashFormat';
import { trashedFilePath } from '../utils/trashPaths';

/** Props for `TrashRow`. */
export interface TrashRowProps {
  item: TrashItem;
  selected: boolean;
  retentionDays: number;
  onPress: (item: TrashItem) => void;
}

/** Trashed item: thumb (with a selection badge), name, where it came from, and when it goes. */
export const TrashRow = memo(function TrashRow({ item, selected, retentionDays, onPress }: TrashRowProps) {
  const theme = useTheme();
  const left = countdown(item.deletedAtMs, retentionDays);
  const leftColor = { calm: theme.colors.textSecondary, soon: theme.colors.warning, urgent: theme.colors.danger }[left.tone];
  const volumeRoot = item.root.slice(0, -TRASH_DIR.length - 1);
  // A FileEntry stand-in, so thumbnails and kind icons work like everywhere else.
  const entry: FileEntry = { name: item.name, kind: item.kind, size: item.size, modifiedMs: item.deletedAtMs, hidden: false, isSymlink: false, childCount: -1 };
  const badge = useAnimatedStyle(() => {
    const scale = selected ? 1 : 0;
    return { transform: [{ scale: theme.reduceMotion ? scale : withSpring(scale, theme.springs.bouncy) }] };
  }, [selected, theme.reduceMotion]);

  return (
    <Touchable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}${selected ? ', selected' : ''}, ${left.label}`}
      accessibilityState={{ selected }}
      onPress={() => onPress(item)}
      style={[styles.row, { backgroundColor: selected ? theme.colors.accentSoft : 'transparent', borderBottomColor: theme.colors.separator }]}
    >
      <View style={styles.thumb}>
        <View style={{ opacity: selected ? 0.8 : 1 }}>
          <EntryThumb entry={entry} path={trashedFilePath(item.root, item.id)} size={46} radius={12} />
        </View>
        <Animated.View style={[styles.badge, { backgroundColor: theme.colors.accent, borderColor: theme.colors.ground }, badge]}>
          <Icon name="check" size={12} color={theme.colors.onPrimary} strokeWidth={3.2} />
        </Animated.View>
      </View>
      <View style={styles.text}>
        <Text variant="body" numberOfLines={1}>
          {item.name}
        </Text>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {fromFolder(item.originalPath, volumeRoot)} · Deleted{' '}
          <Text variant="mono" tone="tertiary">
            {deletedWhen(item.deletedAtMs)}
          </Text>
        </Text>
        <Text variant="caption" numberOfLines={1}>
          <Text variant="caption" color={leftColor} style={{ fontFamily: theme.type.callout.fontFamily }}>
            {left.label}
          </Text>
          <Text variant="caption" tone="tertiary">
            {' '}·{' '}
          </Text>
          <Text variant="mono" tone="secondary">
            {formatBytes(item.size)}
          </Text>
        </Text>
      </View>
    </Touchable>
  );
});

const styles = StyleSheet.create({
  row: { minHeight: 76, paddingHorizontal: 8, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 14, borderBottomWidth: 1 },
  thumb: { width: 46, height: 46 },
  badge: { position: 'absolute', left: -5, top: -5, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, minWidth: 0, gap: 3 },
});
