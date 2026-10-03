import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { Touchable } from '@/components/ui/Touchable';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `SizeRow`. */
export interface SizeRowProps {
  /** Dot, icon or thumbnail on the left. */
  leading: ReactNode;
  title: string;
  sub: string;
  bytes: number;
  /** Bar length as a share of the section's biggest row (0–1). */
  share: number;
  color: string;
  onPress?: () => void;
  last?: boolean;
}

/** A row with a size and a bar under it (breakdown, biggest folders and files). */
export function SizeRow({ leading, title, sub, bytes, share, color, onPress, last }: SizeRowProps) {
  const theme = useTheme();
  return (
    <Touchable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={`${title}, ${formatBytes(bytes)}, ${sub}`}
      onPress={onPress}
      disabled={!onPress}
      style={[styles.row, { borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }]}
    >
      {leading}
      <View style={styles.body}>
        <View style={styles.line}>
          <Text variant="body" numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Text variant="mono" tabular>
            {formatBytes(bytes)}
          </Text>
        </View>
        <Text variant="caption" tone="tertiary" numberOfLines={1}>
          {sub}
        </Text>
        <View style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}>
          <View style={[styles.fill, { width: `${Math.max(share * 100, 1.5)}%`, backgroundColor: color }]} />
        </View>
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  body: { flex: 1, minWidth: 0, gap: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { flex: 1 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden', marginTop: 4 },
  fill: { height: 4, borderRadius: 2 },
});
