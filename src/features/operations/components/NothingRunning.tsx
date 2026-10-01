import { StyleSheet, View } from 'react-native';

import { IconWell } from '@/components/ui/IconWell';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Dashed card shown in place of the running job when the queue is idle. */
export function NothingRunning() {
  const theme = useTheme();
  return (
    <View style={[styles.card, { borderColor: theme.colors.border }]}>
      <IconWell icon="check" size={42} radius={21} background={theme.colors.successSoft} color={theme.colors.success} strokeWidth={2} />
      <View style={styles.text}>
        <Text variant="headline">Nothing running</Text>
        <Text variant="caption" tone="tertiary">
          New copies and moves show up here
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 22, paddingHorizontal: 16, borderRadius: 24, borderWidth: 1, borderStyle: 'dashed', flexDirection: 'row', alignItems: 'center', gap: 14 },
  text: { flex: 1, gap: 2 },
});
