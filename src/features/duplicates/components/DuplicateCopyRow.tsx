import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Pill } from '@/components/ui/Pill';
import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { primaryRoot } from '@/features/access/utils/volumes';
import { EntryThumb } from '@/features/browse/components/entries/EntryThumb';
import { SelectCheck } from '@/features/browse/components/selection/SelectCheck';
import { friendlyLocation } from '@/features/category/utils/sources';
import { formatBytes, formatDate } from '@/lib/format';

import type { DuplicateCopy } from '../types';

/** Props for `DuplicateCopyRow`. */
export interface DuplicateCopyRowProps {
  copy: DuplicateCopy;
  /** This copy stays; the others go to the Trash. */
  kept: boolean;
  /** The group is kept whole: no copy is marked. */
  keepingAll: boolean;
  /** The suggested copy (BEST badge). */
  best: boolean;
  onKeep: (path: string) => void;
}

/** One copy in a duplicate group: thumb, folder, size and date; tap to keep this one instead. */
export const DuplicateCopyRow = memo(function DuplicateCopyRow({ copy, kept, keepingAll, best, onKeep }: DuplicateCopyRowProps) {
  const where = friendlyLocation(copy.hit.parentPath, primaryRoot());
  const { entry } = copy.hit;
  const dropped = !kept && !keepingAll;
  return (
    <Touchable
      accessibilityRole="radio"
      accessibilityState={{ checked: kept }}
      accessibilityLabel={`${kept ? 'Keeping' : keepingAll ? 'Keeping' : 'Removing'} ${entry.name} in ${where}`}
      accessibilityHint="Keeps this copy instead"
      onPress={() => onKeep(copy.path)}
      style={[styles.row, { opacity: dropped ? 0.5 : 1 }]}
    >
      <EntryThumb entry={entry} path={copy.path} size={48} />
      <View style={styles.text}>
        <View style={styles.title}>
          <Text variant="callout" numberOfLines={1} style={styles.where}>
            {where}
          </Text>
          {best && <Pill label="BEST" subtle />}
        </View>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {entry.name} · {formatBytes(entry.size)} · {formatDate(entry.modifiedMs)}
        </Text>
      </View>
      <SelectCheck selected={kept || keepingAll} variant="plain" />
    </Touchable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, paddingHorizontal: 12 },
  text: { flex: 1, minWidth: 0, gap: 3 },
  title: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  where: { flexShrink: 1 },
});
