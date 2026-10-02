import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

/** Props for `OutcomeBar`. */
export interface OutcomeBarProps {
  ok: number;
  failed: number;
  /** Items a stopped job never reached. */
  cancelled: number;
  total: number;
}

/** Stacked bar of how a job's files ended: done (green), failed (red), not reached (grey). */
export function OutcomeBar({ ok, failed, cancelled, total }: OutcomeBarProps) {
  const theme = useTheme();
  const parts = [
    { n: ok, color: theme.colors.success },
    { n: failed, color: theme.colors.danger },
    { n: cancelled, color: theme.colors.textTertiary },
  ].filter((p) => p.n > 0);
  return (
    <View
      accessibilityLabel={`${ok} done, ${failed} failed${cancelled ? `, ${cancelled} not finished` : ''}`}
      style={[styles.track, { backgroundColor: theme.colors.control }]}
    >
      {parts.map((p) => (
        <View key={p.color} style={{ flex: p.n / Math.max(1, total), backgroundColor: p.color }} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 4, overflow: 'hidden', flexDirection: 'row', gap: 2 },
});
