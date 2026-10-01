import { StyleSheet, View } from 'react-native';

import type { Segment } from '@/features/storage/types';

const HEIGHT = 47;

/** One treemap cell tinted with its segment colour (an empty spacer when there is none). */
function Cell({ segment, radius, flex }: { segment: Segment | undefined; radius: number; flex: number }) {
  if (!segment) return <View style={{ flex }} />;
  return <View style={{ flex, borderRadius: radius, backgroundColor: `${segment.color}38`, borderWidth: 1, borderColor: `${segment.color}59` }} />;
}

/**
 * Decorative treemap of the five largest segments in a fixed layout (one big cell, then a 2×2).
 *
 * @param segments - Storage segments, sorted largest first.
 */
export function MiniTreemap({ segments }: { segments: Segment[] }) {
  const [a, b, c, d, e] = segments;
  if (!a) return <View style={{ height: HEIGHT }} />;
  return (
    <View aria-hidden style={styles.root}>
      <View style={styles.half}>
        <Cell segment={a} radius={8} flex={1} />
      </View>
      <View style={[styles.half, styles.gap]}>
        <View style={[styles.row, { flex: 26 }]}>
          <Cell segment={b} radius={8} flex={3} />
          <Cell segment={c} radius={8} flex={2} />
        </View>
        <View style={[styles.row, { flex: 18 }]}>
          <Cell segment={d} radius={6} flex={3} />
          <Cell segment={e} radius={6} flex={2} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: HEIGHT, flexDirection: 'row', gap: 3 },
  half: { flex: 5 },
  gap: { gap: 3 },
  row: { flexDirection: 'row', gap: 3 },
});
