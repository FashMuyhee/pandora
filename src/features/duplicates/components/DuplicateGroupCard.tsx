import { memo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { KeepChoice, ReviewGroup } from '../types';
import { shortHash } from '../utils/duplicates';
import { DuplicateCopyRow } from './DuplicateCopyRow';

/** Props for `DuplicateGroupCard`. */
export interface DuplicateGroupCardProps {
  group: ReviewGroup;
  /** Path being kept, or "all" when the group is left alone. */
  keep: KeepChoice;
  onKeep: (sha256: string, path: string) => void;
  onToggleKeepAll: (sha256: string, best: string) => void;
}

/** A set of identical files: name, copy count and short hash, a "Keep all" toggle, then the copies. */
export const DuplicateGroupCard = memo(function DuplicateGroupCard({ group, keep, onKeep, onToggleKeepAll }: DuplicateGroupCardProps) {
  const theme = useTheme();
  const keepingAll = keep === 'all';
  const name = group.copies.find((c) => c.path === group.best)?.hit.entry.name ?? group.copies[0]!.hit.entry.name;
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text variant="callout" numberOfLines={1} style={{ fontFamily: theme.type.label.fontFamily }}>
            {name} · {group.copies.length} copies
          </Text>
          <Text variant="mono" tone="tertiary">
            {shortHash(group.sha256)}
          </Text>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: keepingAll }}
          onPress={() => onToggleKeepAll(group.sha256, group.best)}
          hitSlop={8}
          style={[styles.keepAll, { backgroundColor: keepingAll ? theme.colors.accentSoft : theme.colors.control }]}
        >
          <Text variant="caption" color={keepingAll ? theme.colors.accent : undefined}>
            Keep all
          </Text>
        </Pressable>
      </View>
      <Group>
        {group.copies.map((c) => (
          <DuplicateCopyRow
            key={c.path}
            copy={c}
            kept={!keepingAll && keep === c.path}
            keepingAll={keepingAll}
            best={c.path === group.best}
            onKeep={(path) => onKeep(group.sha256, path)}
          />
        ))}
      </Group>
    </View>
  );
});

const styles = StyleSheet.create({
  root: { gap: 8, paddingTop: 18 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  titles: { flex: 1, minWidth: 0, gap: 2 },
  keepAll: { height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center' },
});
