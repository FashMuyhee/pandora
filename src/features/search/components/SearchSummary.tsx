import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';

/** Props for `SearchSummary`. */
export interface SearchSummaryProps {
  summary: string;
  /** How long the search took, or null to hide the timing. */
  elapsedMs: number | null;
}

/** Status line above the results, with the search time on the right. */
export function SearchSummary({ summary, elapsedMs }: SearchSummaryProps) {
  return (
    <View style={styles.row}>
      <Text variant="caption" tone="tertiary" style={styles.flex}>
        {summary}
      </Text>
      {elapsedMs !== null && (
        <Text variant="mono" tone="tertiary">
          {(elapsedMs / 1000).toFixed(2)} s
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 },
  flex: { flex: 1 },
});
