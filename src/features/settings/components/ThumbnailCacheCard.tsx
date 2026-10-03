import type { CacheUsage } from 'pandora-core';
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

/** The bar fills against this size (the design's "/ 1 GB"). */
const CAP = 1_000_000_000;

/** Props for `ThumbnailCacheCard`. */
export interface ThumbnailCacheCardProps {
  /** null while measuring. */
  cache: CacheUsage | null;
  /** Bytes freed by the last Clear; null before. */
  freed: number | null;
  onClear: () => void;
}

/** Thumbnail cache size against 1 GB, with Clear. */
export function ThumbnailCacheCard({ cache, freed, onClear }: ThumbnailCacheCardProps) {
  const theme = useTheme();
  const bytes = cache?.bytes ?? 0;
  const empty = !!cache && bytes === 0;
  const note =
    freed !== null
      ? `Freed ${formatBytes(freed)}. Thumbnails rebuild as you browse.`
      : cache
        ? `${formatCount(cache.files)} thumbnails. They rebuild as you browse.`
        : 'Measuring…';
  return (
    <View style={[styles.card, { borderBottomWidth: 1, borderBottomColor: theme.colors.separator }]}>
      <View style={styles.head}>
        <Text variant="body">Thumbnail cache</Text>
        <Text variant="mono" tone="secondary">
          {formatBytes(bytes)} / 1 GB
        </Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}>
        <View style={[styles.fill, { width: `${Math.min(100, (bytes / CAP) * 100)}%`, backgroundColor: theme.colors.accent }]} />
      </View>
      <View style={styles.foot}>
        <Text variant="caption" tone="tertiary" style={styles.note}>
          {note}
        </Text>
        <Pressable
          accessibilityRole="button"
          disabled={empty || !cache}
          onPress={onClear}
          style={({ pressed }) => [styles.button, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control, opacity: empty ? 0.5 : 1 }]}
        >
          <Text variant="callout" tone={empty ? 'tertiary' : 'primary'}>
            {empty ? 'Cleared' : 'Clear cache'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, gap: 12 },
  head: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { height: 6, borderRadius: 3 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  note: { flex: 1, lineHeight: 17 },
  button: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center' },
});
