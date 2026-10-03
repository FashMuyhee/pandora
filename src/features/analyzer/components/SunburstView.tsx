import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import type { UsageBlock } from '../types';
import { typeColor } from '../utils/colors';
import { childArcs, donutArcs, sameBlock } from '../utils/usage';

/** Props for `SunburstView`. */
export interface SunburstViewProps {
  blocks: UsageBlock[];
  total: number;
  /** Name of the level, shown in the middle. */
  levelName: string;
  selected: UsageBlock | null;
  onSelect: (block: UsageBlock) => void;
  /** Children of the biggest folders, by path: drawn as the outer ring. */
  rings: Map<string, UsageBlock[]>;
}

/** SVG path of a ring segment between two angles (radians, 0 = top, clockwise). */
function arc(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number): string {
  const p = (r: number, a: number) => `${cx + r * Math.sin(a)} ${cy - r * Math.cos(a)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1} ${r1} 0 ${large} 1 ${p(r1, a1)} L${p(r0, a1)} A${r0} ${r0} 0 ${large} 0 ${p(r0, a0)} Z`;
}

/**
 * Sunburst of a folder: its items on the inner ring, what's inside its biggest folders on the
 * outer ring, the level's size in the middle. Tap a segment to select it (tap again to open).
 */
export function SunburstView({ blocks, total, levelName, selected, onSelect, rings }: SunburstViewProps) {
  const theme = useTheme();
  const [size, setSize] = useState(0);
  const c = size / 2;
  const edge = c - 6;
  const inner = edge * 0.42;
  const outer = edge * 0.72;
  // A hairline gap between segments, in radians.
  const pad = 0.012;

  return (
    <View onLayout={(e) => setSize(e.nativeEvent.layout.width)} style={{ aspectRatio: 1 }}>
      {size > 0 && total > 0 && (
        <Svg width={size} height={size}>
          {donutArcs(blocks, total).flatMap(({ block: b, a0, a1 }) =>
            childArcs(rings.get(b.path) ?? [], b.bytes, a0, a1)
              .filter((ch) => ch.a1 - ch.a0 >= pad * 2)
              .map(({ block: ch, a0: c0, a1: c1 }) => (
                <Path
                  key={`ring:${ch.path || `${b.path}/${ch.name}`}`}
                  d={arc(c, c, outer + 3, edge - 4, c0 + pad, c1 - pad)}
                  fill={`${typeColor(ch.type, theme.colors.category)}${sameBlock(selected, ch) ? '80' : '2A'}`}
                  onPress={() => onSelect(ch)}
                />
              )),
          )}
          {donutArcs(blocks, total).map(({ block: b, a0, a1 }) => {
            if (a1 - a0 < pad * 2) return null;
            const color = typeColor(b.type, theme.colors.category);
            const on = sameBlock(selected, b);
            return (
              <Path
                key={b.path || b.name}
                d={arc(c, c, on ? inner - 4 : inner, on ? outer : outer - 6, a0 + pad, a1 - pad)}
                fill={`${color}${on ? '80' : '40'}`}
                stroke={on ? color : 'none'}
                strokeWidth={1.5}
                onPress={() => onSelect(b)}
              />
            );
          })}
        </Svg>
      )}
      <View pointerEvents="none" style={styles.centre}>
        <Text variant="subhead" tone="secondary">
          {levelName}
        </Text>
        <Text variant="title" tabular>
          {formatBytes(total)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  centre: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', gap: 2 },
});
