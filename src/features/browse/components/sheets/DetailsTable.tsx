import { StyleSheet, View } from 'react-native';

import { Group } from '@/components/ui/Group';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { DetailRow } from '../../utils/details';

/** Label/value table in the details sheet; values are selectable for copying paths. */
export function DetailsTable({ rows }: { rows: DetailRow[] }) {
  const theme = useTheme();
  return (
    <Group bordered={false}>
      {rows.map(([label, value], i) => (
        <View
          key={label}
          style={[styles.row, { borderBottomWidth: i === rows.length - 1 ? 0 : 1, borderBottomColor: theme.colors.separator }]}
        >
          <Text variant="callout" tone="tertiary" style={styles.label}>
            {label}
          </Text>
          <Text variant="callout" selectable style={styles.value}>
            {value}
          </Text>
        </View>
      ))}
    </Group>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 16, paddingVertical: 12 },
  label: { width: 80 },
  value: { flex: 1 },
});
