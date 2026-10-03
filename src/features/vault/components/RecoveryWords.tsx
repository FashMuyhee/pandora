import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `RecoveryWords`. */
export interface RecoveryWordsProps {
  words: string[];
  /** Words show as dots until revealed. */
  hidden: boolean;
  onReveal: () => void;
}

/** The 24 numbered words in two columns, masked until tapped. */
export function RecoveryWords({ words, hidden, onReveal }: RecoveryWordsProps) {
  const theme = useTheme();
  const half = Math.ceil(words.length / 2);
  const column = (start: number) => (
    <View style={styles.column}>
      {words.slice(start, start + half).map((w, i) => (
        <View key={start + i} style={[styles.word, { borderColor: theme.colors.border }]}>
          <Text variant="mono" tone="tertiary" tabular style={styles.n}>
            {start + i + 1}
          </Text>
          <Text variant="body" selectable={false} style={styles.text}>
            {hidden ? '•••••' : w}
          </Text>
        </View>
      ))}
    </View>
  );
  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
      <View style={styles.columns}>
        {column(0)}
        {column(half)}
      </View>
      {hidden && words.length > 0 && (
        <Pressable accessibilityRole="button" onPress={onReveal} style={[styles.reveal, { backgroundColor: theme.colors.primary }]}>
          <Icon name="eye" size={16} color={theme.colors.onPrimary} />
          <Text variant="label" color={theme.colors.onPrimary}>
            Tap to reveal
          </Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 20, borderWidth: 1, padding: 12, alignItems: 'center', justifyContent: 'center' },
  columns: { flexDirection: 'row', gap: 10, alignSelf: 'stretch' },
  column: { flex: 1, gap: 6 },
  word: { height: 38, borderRadius: 12, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12 },
  n: { width: 18, textAlign: 'right' },
  text: { flex: 1 },
  reveal: { position: 'absolute', height: 44, paddingHorizontal: 18, borderRadius: 22, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
