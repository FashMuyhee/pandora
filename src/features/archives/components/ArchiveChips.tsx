import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ArchiveChips`. */
export interface ArchiveChipsProps {
  /** "ZIP · Deflate". */
  chip: string;
  selectedCount: number;
}

/** Read-only and format chips with the selection count (pinned under the bar once scrolled). */
export function ArchiveChips({ chip, selectedCount }: ArchiveChipsProps) {
  const theme = useTheme();
  const pill = [styles.pill, { borderColor: theme.colors.border }];
  return (
    <View style={styles.row}>
      <View style={pill}>
        <Icon name="lock" size={12} color={theme.colors.textSecondary} strokeWidth={2} />
        <Text variant="caption" tone="secondary">
          Read-only
        </Text>
      </View>
      <View style={pill}>
        <Text variant="mono" tone="secondary" style={{ fontSize: 11 }}>
          {chip}
        </Text>
      </View>
      <Text variant="label" color={theme.colors.accent} tabular style={styles.count}>
        {selectedCount} selected
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 12, paddingBottom: 6 },
  pill: { height: 30, paddingHorizontal: 12, borderRadius: 15, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  count: { marginLeft: 'auto' },
});
