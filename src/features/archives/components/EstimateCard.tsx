import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `EstimateCard`. */
export interface EstimateCardProps {
  /** Estimated archive size in bytes. */
  estimate: number;
  /** Bytes being packed. */
  total: number;
  /** Level 0 stores without compressing. */
  store: boolean;
}

/** "Estimated size ~231 MB of 248.6 MB" card (Compress artboard). */
export function EstimateCard({ estimate, total, store }: EstimateCardProps) {
  const theme = useTheme();
  return (
    <View style={[styles.card, { borderColor: theme.colors.border }]}>
      <View style={styles.text}>
        <Text variant="body" style={{ fontSize: 14 }}>
          Estimated size
        </Text>
        <Text variant="caption" tone="tertiary">
          {store ? 'Store only packs, no compression' : 'Photos and video barely shrink'}
        </Text>
      </View>
      <View style={styles.figures}>
        <Text variant="mono" accessibilityLiveRegion="polite" style={styles.estimate}>
          {store ? formatBytes(estimate) : `~${formatBytes(estimate)}`}
        </Text>
        <Text variant="mono" tone="tertiary">
          of {formatBytes(total)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 16, borderWidth: 1 },
  text: { flex: 1, gap: 2 },
  figures: { alignItems: 'flex-end', gap: 2 },
  estimate: { fontSize: 17, lineHeight: 22 },
});
