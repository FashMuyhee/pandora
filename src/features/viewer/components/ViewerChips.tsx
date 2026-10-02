import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

import { VIEWER_COLORS } from '../constants';

/** Mono info chips under the picture: size in pixels, bytes and format. */
export function ViewerChips({ chips }: { chips: string[] }) {
  return (
    <View style={styles.row}>
      {chips.map((c) => (
        <View key={c} style={[styles.chip, { backgroundColor: VIEWER_COLORS.surface, borderColor: VIEWER_COLORS.border }]}>
          <Text variant="mono" color={VIEWER_COLORS.textSecondary} style={styles.label}>
            {c}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 20 },
  chip: { height: 28, paddingHorizontal: 10, borderRadius: 14, borderWidth: 1, justifyContent: 'center' },
  label: { fontSize: 11 },
});
