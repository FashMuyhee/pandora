import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { usePulse } from '@/lib/motion';
import { useTheme } from '@/theme';

/** Props for `LoadingState`. */
export interface LoadingStateProps {
  /** 1: list rows · 2: gallery tiles · 3: grid tiles. */
  columns?: number;
}

/**
 * Pulsing placeholders while the core reads a folder (LoadingHuge artboard), shaped like the
 * folder's layout so content lands where the skeleton was.
 */
export function LoadingState({ columns = 1 }: LoadingStateProps) {
  const theme = useTheme();
  const pulse = usePulse(theme.reduceMotion);
  return (
    <Animated.View accessibilityLabel="Reading folder" accessibilityRole="progressbar" style={pulse}>
      {columns > 1 ? <TileSkeleton columns={columns} /> : <RowSkeleton />}
    </Animated.View>
  );
}

/** Varies placeholder text widths so the skeleton doesn't look like a barcode. */
const barWidth = (i: number, base: number, step: number) => `${base - ((i * step) % 35)}%` as const;

/** Grid / gallery placeholders; same box as `EntryTile` (6 px padding, square well, two lines). */
function TileSkeleton({ columns }: { columns: number }) {
  const theme = useTheme();
  const rows = columns === 2 ? 3 : 4;
  const strong = { backgroundColor: theme.colors.surfaceRaised };
  const faint = { backgroundColor: theme.colors.surface };
  return Array.from({ length: rows }, (_, r) => (
    <View key={r} style={styles.tileRow}>
      {Array.from({ length: columns }, (_, c) => (
        <View key={c} style={styles.tile}>
          <View style={[styles.well, faint]} />
          <View style={styles.tileText}>
            <View style={[styles.line, strong, { width: barWidth(r * columns + c, 80, 17) }]} />
            <View style={[styles.subline, faint, { width: '45%' }]} />
          </View>
        </View>
      ))}
    </View>
  ));
}

/** List placeholders; same box as `EntryRow`. */
function RowSkeleton() {
  const theme = useTheme();
  const compact = theme.density === 'compact';
  const thumb = compact ? 34 : 42;
  const strong = { backgroundColor: theme.colors.surfaceRaised };
  const faint = { backgroundColor: theme.colors.surface };
  return Array.from({ length: 10 }, (_, i) => (
    <View key={i} style={[styles.row, { height: compact ? 48 : 62 }]}>
      <View style={[{ width: thumb, height: thumb, borderRadius: 12 }, strong]} />
      <View style={styles.rowText}>
        <View style={[styles.line, strong, { width: barWidth(i, 70, 13) }]} />
        <View style={[styles.subline, faint, { width: '30%' }]} />
      </View>
    </View>
  ));
}

const styles = StyleSheet.create({
  tileRow: { flexDirection: 'row' },
  tile: { flex: 1, padding: 6, gap: 8 },
  well: { aspectRatio: 1, borderRadius: 16 },
  tileText: { gap: 5, paddingHorizontal: 2, paddingBottom: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowText: { flex: 1, gap: 8 },
  line: { height: 10, borderRadius: 5 },
  subline: { height: 8, borderRadius: 4 },
});
