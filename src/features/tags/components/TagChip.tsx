import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { TagCoverage } from '../types';

/** Props for `TagChip`. */
export interface TagChipProps {
  name: string;
  color: string;
  state: TagCoverage;
  /** Items carrying it (for "some"). */
  count: number;
  /** Items being tagged. */
  total: number;
  onPress: () => void;
}

/** A tag in the Tags sheet: filled with a check when on every item, a "1/3" badge when on some. */
export function TagChip({ name, color, state, count, total, onPress }: TagChipProps) {
  const theme = useTheme();
  const on = state === 'all';
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on ? true : state === 'some' ? 'mixed' : false }}
      accessibilityLabel={`${name}${state === 'some' ? `, on ${count} of ${total}` : ''}`}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: on ? `${color}29` : 'transparent',
          borderColor: on ? color : theme.colors.border,
          borderStyle: state === 'some' ? 'dashed' : 'solid',
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text variant="body" style={{ fontSize: 14 }}>
        {name}
      </Text>
      {/* The trailing slot keeps its width whatever the state, so toggling never reflows the
          chips under the finger (taps used to land on the neighbouring tag). */}
      <View style={[styles.trailing, total > 1 && styles.trailingWide]}>
        {on && <Icon name="check" size={14} color={theme.colors.text} strokeWidth={2.6} />}
        {state === 'some' && (
          <View style={[styles.badge, { backgroundColor: theme.colors.surfaceRaised }]}>
            <Text variant="mono" tone="secondary" style={{ fontSize: 11 }}>
              {count}/{total}
            </Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { height: 38, paddingHorizontal: 12, borderRadius: 19, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  trailing: { minWidth: 14, alignItems: 'center' },
  // Room for a "1/3" badge when several items are tagged at once.
  trailingWide: { minWidth: 34 },
  badge: { borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 },
});
