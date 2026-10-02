import { StyleSheet, TextInput, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { RoundToggle } from './RoundToggle';

/** Props for `FindBar`. */
export interface FindBarProps {
  /** Placeholder and spoken name ("Find in file"). */
  label: string;
  query: string;
  onChange: (query: string) => void;
  /** "2 / 5", or "" while there's no query. */
  position: string;
  onPrev: () => void;
  onNext: () => void;
}

/** Search field of the document viewers (find in file / PDF) with the match position and previous / next buttons. */
export function FindBar({ label, query, onChange, position, onPrev, onNext }: FindBarProps) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <View style={[styles.field, { backgroundColor: theme.colors.control, borderColor: theme.colors.border }]}>
        <TextInput
          autoFocus
          value={query}
          onChangeText={onChange}
          placeholder={label}
          placeholderTextColor={theme.colors.textTertiary}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={onNext}
          accessibilityLabel={label}
          style={[theme.type.mono, styles.input, { color: theme.colors.text }]}
        />
        {!!position && (
          <Text variant="mono" tone="secondary">
            {position}
          </Text>
        )}
      </View>
      <RoundToggle icon="chevronUp" accessibilityLabel="Previous match" onPress={onPrev} />
      <RoundToggle icon="chevronDown" accessibilityLabel="Next match" onPress={onNext} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingTop: 8 },
  field: { flex: 1, height: 40, borderRadius: 20, borderWidth: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8 },
  input: { flex: 1, padding: 0 },
});
