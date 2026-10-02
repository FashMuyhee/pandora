import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { useTheme } from '@/theme';

import { COLLAGE_DRIFT_SPEED, COLLAGE_GAP, COLLAGE_TILE_WIDTH, type CollageColumnSpec } from '../constants';
import { useColumnDrift } from '../hooks/useColumnDrift';
import { columnLoopLength } from '../utils/collage';

/** Props for `CollageColumn`. */
export interface CollageColumnProps {
  column: CollageColumnSpec;
  /** Screen width / design canvas width. */
  scale: number;
}

/**
 * One column of the Welcome collage. A drifting column stacks its tiles three times, starting one
 * pass above its design position, so a full pass up or down always keeps the collage covered.
 */
export function CollageColumn({ column, scale }: CollageColumnProps) {
  const reduceMotion = useTheme().reduceMotion;
  const loop = columnLoopLength(column);
  const drift = useColumnDrift(loop * scale, (loop / COLLAGE_DRIFT_SPEED) * 1000, column.drift, reduceMotion);
  const copies = column.drift === 'still' ? 1 : 3;
  const top = column.drift === 'still' ? column.top : column.top - loop;

  return (
    <Animated.View
      style={[styles.column, { left: column.x * scale, top: top * scale, width: COLLAGE_TILE_WIDTH * scale, gap: COLLAGE_GAP * scale }, drift]}
    >
      {Array.from({ length: copies }, (_, c) =>
        column.tiles.map((t, i) => (
          <Image key={`${c}-${i}`} source={t.src} contentFit="cover" style={[styles.tile, { height: t.h * scale }]} />
        )),
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  column: { position: 'absolute' },
  tile: { width: '100%', borderRadius: 22 },
});
