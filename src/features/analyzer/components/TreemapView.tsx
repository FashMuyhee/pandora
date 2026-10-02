import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { UsageBlock } from '../types';
import { squarify } from '../utils/treemap';
import { typeColor } from '../utils/colors';
import { sameBlock } from '../utils/usage';

/** Props for `TreemapView`. */
export interface TreemapViewProps {
  blocks: UsageBlock[];
  /** Bytes of the whole level (for percentages). */
  total: number;
  selected: UsageBlock | null;
  onSelect: (block: UsageBlock) => void;
}

const GAP = 2;

/** Squarified treemap of a folder's items, tinted by what each mostly holds (AnalyzerMap artboard). */
export function TreemapView({ blocks, total, selected, onSelect }: TreemapViewProps) {
  const theme = useTheme();
  const [width, setWidth] = useState(0);
  const height = Math.round(width * 1.2);
  const placed = squarify(blocks, width, height);

  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={{ height: height || 420 }}>
      {placed.map((b) => {
        const color = typeColor(b.type, theme.colors.category);
        const on = sameBlock(selected, b);
        const w = b.w - GAP * 2;
        const h = b.h - GAP * 2;
        const big = w > 90 && h > 70;
        return (
          <Pressable
            key={b.path || b.name}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={`${b.name}, ${formatBytes(b.bytes)}`}
            onPress={() => onSelect(b)}
            style={[
              styles.block,
              {
                left: b.x + GAP,
                top: b.y + GAP,
                width: w,
                height: h,
                borderRadius: big ? 14 : 8,
                padding: big ? (w > 110 ? 12 : 9) : 6,
                backgroundColor: `${color}${on ? '4D' : '29'}`,
                borderColor: on ? color : `${color}4D`,
                boxShadow: on ? `0 0 0 2px ${theme.colors.ground}, 0 0 0 4px ${color}` : undefined,
              },
            ]}
          >
            {w > 56 && h > 38 && (
              <View style={styles.label}>
                <Text variant="label" numberOfLines={1} style={{ fontSize: big ? (w > 110 ? 15 : 13) : 11 }}>
                  {b.name}
                </Text>
                <Text variant="mono" color={color} style={styles.size}>
                  {formatBytes(b.bytes)}
                </Text>
              </View>
            )}
            {big && h > 110 && total > 0 && (
              <Text variant="mono" tone="secondary" style={styles.size}>
                {Math.round((b.bytes / total) * 100)}%
              </Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { position: 'absolute', borderWidth: 1, overflow: 'hidden', justifyContent: 'space-between' },
  label: { gap: 2, minWidth: 0 },
  size: { fontSize: 11 },
});
