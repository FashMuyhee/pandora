import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { capitalize } from '@/lib/format';
import { useTheme, type AccentName } from '@/theme';

import { DEFAULT_ACCENT } from '../constants';

/** Accent name and hex, plus sample accent UI (progress bar, soft chip, FAB). */
export function AccentPreview({ accent }: { accent: AccentName }) {
  const theme = useTheme();
  const label = { fontFamily: theme.type.label.fontFamily };
  return (
    <>
      <View style={styles.header}>
        <Text variant="callout" style={label}>
          {capitalize(accent)}
          {accent === DEFAULT_ACCENT ? ' (default)' : ''}
        </Text>
        <Text variant="mono" tone="secondary" style={styles.hex}>
          {theme.colors.accent}
        </Text>
      </View>
      <View style={styles.samples} aria-hidden>
        <View style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}>
          <View style={[styles.fill, { backgroundColor: theme.colors.accent }]} />
        </View>
        <View style={[styles.chip, { backgroundColor: theme.colors.accentSoft }]}>
          <Text variant="caption" color={theme.colors.accentInk} style={label}>
            3 selected
          </Text>
        </View>
        <IconWell icon="plus" size={40} radius={20} iconSize={18} strokeWidth={2.2} background={theme.colors.accent} color={theme.colors.onPrimary} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  hex: { fontSize: 13 },
  samples: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { flex: 1, height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { width: '62%', height: 6, borderRadius: 3 },
  chip: { height: 30, paddingHorizontal: 12, borderRadius: 15, justifyContent: 'center' },
});
