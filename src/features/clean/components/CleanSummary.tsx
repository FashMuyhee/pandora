import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { splitBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `CleanSummary`. */
export interface CleanSummaryProps {
  /** Bytes the Clean button would free, or just freed. */
  bytes: number;
  /** Just cleaned: "Freed just now" in green and an empty bar. */
  done: boolean;
  /** Bar segments: included groups, then the excluded remainder. */
  bar: { key: string; grow: number; rest: boolean }[];
}

/** "Ready to free 2.4 GB" figure with a bar of what's included (Clean artboard). */
export function CleanSummary({ bytes, done, bar }: CleanSummaryProps) {
  const theme = useTheme();
  const { value, unit } = splitBytes(bytes);
  // Shades of the accent for each included group, light to lighter.
  const tints = ['', 'CC', '99', '66', '4D', '33'];
  return (
    <View accessible accessibilityLabel={`${done ? 'Freed just now' : 'Ready to free'} ${value} ${unit}`} style={styles.root}>
      <Text variant="subhead" color={done ? theme.colors.success : theme.colors.textTertiary}>
        {done ? 'Freed just now' : 'Ready to free'}
      </Text>
      <View style={styles.figure}>
        <Text variant="display" tabular style={styles.value}>
          {value}
        </Text>
        <Text variant="title" tone="secondary">
          {unit}
        </Text>
      </View>
      <View style={styles.bar}>
        {(done ? [{ key: 'rest', grow: 1, rest: true }] : bar).map((s, i) => (
          <View
            key={s.key}
            style={[styles.segment, { flexGrow: s.grow, backgroundColor: s.rest ? theme.colors.border : `${theme.colors.accent}${tints[Math.min(i, tints.length - 1)]}` }]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 4 },
  figure: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  value: { lineHeight: 58 },
  bar: { flexDirection: 'row', gap: 3, height: 6, marginTop: 8 },
  segment: { flexBasis: 0, borderRadius: 3 },
});
