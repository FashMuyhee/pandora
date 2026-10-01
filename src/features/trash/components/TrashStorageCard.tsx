import { Pressable, StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { plural, splitBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { TrashItem } from '../types';
import { trashBreakdown, type TrashCategory } from '../utils/trashFormat';

/** Props for `TrashStorageCard`. */
export interface TrashStorageCardProps {
  items: TrashItem[];
  /** Auto-delete period in days; 0 = never. */
  retentionDays: number;
  onCycleRetention: () => void;
  onEmpty: () => void;
}

/** Trash summary card: total size, Empty trash, a size breakdown bar and the auto-delete period. */
export function TrashStorageCard({ items, retentionDays, onCycleRetention, onEmpty }: TrashStorageCardProps) {
  const theme = useTheme();
  const total = items.reduce((s, i) => s + i.size, 0);
  const { value, unit } = items.length ? splitBytes(total) : { value: '0', unit: 'MB' };
  const breakdown = trashBreakdown(items);
  const colors: Record<TrashCategory, string> = {
    photos: theme.colors.category.photos,
    videos: theme.colors.category.videos,
    archives: theme.colors.category.archives,
    documents: theme.colors.category.documents,
    other: theme.colors.category.other,
  };
  const never = retentionDays === 0;

  return (
    <Group style={styles.card}>
      <View style={styles.top}>
        <View style={styles.figure}>
          <View style={styles.sizeRow}>
            <Text variant="display" tabular style={styles.big}>
              {value}
            </Text>
            <Text variant="body" tone="secondary">
              {unit}
            </Text>
          </View>
          <Text variant="caption" tone="tertiary">
            <Text variant="mono" tone="tertiary">
              {plural(items.length, 'item')}
            </Text>{' '}
            · on this phone
          </Text>
        </View>
        {items.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={onEmpty}
            style={({ pressed }) => [styles.empty, { borderColor: `${theme.colors.danger}55`, backgroundColor: pressed ? theme.colors.dangerSoft : 'transparent' }]}
          >
            <Icon name="trash" size={16} color={theme.colors.danger} />
            <Text variant="label" color={theme.colors.danger}>
              Empty trash
            </Text>
          </Pressable>
        )}
      </View>
      <View aria-hidden style={styles.bar}>
        {total > 0 ? (
          (Object.keys(breakdown) as TrashCategory[])
            .filter((k) => breakdown[k] > 0)
            .map((k) => <View key={k} style={[styles.segment, { flex: breakdown[k], backgroundColor: colors[k] }]} />)
        ) : (
          <View style={[styles.segment, { flex: 1, backgroundColor: theme.colors.surfaceRaised }]} />
        )}
      </View>
      <View style={[styles.retention, { borderTopColor: theme.colors.separator }]}>
        <Icon name="info" size={16} color={theme.colors.textTertiary} />
        <Text variant="subhead" tone="secondary" style={styles.flex}>
          {never ? 'Items stay until you delete them' : 'Items are deleted forever after'}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Auto-delete: ${never ? 'never' : `${retentionDays} days`}. Tap to change.`}
          onPress={onCycleRetention}
          style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}
        >
          <Text variant="mono">{never ? 'Never' : `${retentionDays} days`}</Text>
          <Icon name="chevronDown" size={12} color={theme.colors.textSecondary} strokeWidth={2.2} />
        </Pressable>
      </View>
    </Group>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  top: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12 },
  figure: { gap: 2 },
  sizeRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  big: { fontSize: 40, lineHeight: 42, letterSpacing: -1.6 },
  empty: { height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  bar: { flexDirection: 'row', gap: 3, height: 6 },
  segment: { borderRadius: 3 },
  retention: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 10, borderTopWidth: 1 },
  flex: { flex: 1 },
  pill: { height: 32, paddingHorizontal: 12, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 4 },
});
