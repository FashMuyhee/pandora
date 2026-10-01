import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { FieldBox } from '@/components/ui/FieldBox';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { PATTERN_TOKENS } from '../../../utils/batchPattern';

/** Native ID of the "Pattern" label. */
const PATTERN_LABEL_ID = 'batch-pattern';

/** Props for `PatternField`. */
export interface PatternFieldProps {
  pattern: string;
  onChange: (pattern: string) => void;
  /** Appends a token chip's text. */
  onToken: (token: string) => void;
  invalid: boolean;
}

/** Pattern input in Geist Mono with the extension note and insertable token chips. */
export function PatternField({ pattern, onChange, onToken, invalid }: PatternFieldProps) {
  const theme = useTheme();
  const keepsExt = !pattern.includes('{ext}');
  return (
    <View style={styles.root}>
      <View style={styles.labelRow}>
        <Text variant="callout" tone="secondary" nativeID={PATTERN_LABEL_ID}>
          Pattern
        </Text>
        <Text variant="caption" tone="tertiary">
          {keepsExt ? 'Extension kept' : 'Extension from {ext}'}
        </Text>
      </View>
      <FieldBox invalid={invalid}>
        <TextInput
          accessibilityLabelledBy={PATTERN_LABEL_ID}
          value={pattern}
          onChangeText={onChange}
          autoCorrect={false}
          autoCapitalize="none"
          cursorColor={theme.colors.accent}
          selectionColor={`${theme.colors.accent}55`}
          style={[theme.type.mono, styles.input, { color: theme.colors.text }]}
        />
      </FieldBox>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel="Insert token" contentContainerStyle={styles.tokens}>
        {PATTERN_TOKENS.map((t) => (
          <Pressable
            key={t}
            accessibilityRole="button"
            accessibilityLabel={`Insert ${t}`}
            onPress={() => onToken(t)}
            style={({ pressed }) => [styles.token, { backgroundColor: pressed ? theme.colors.pressed : theme.colors.surfaceRaised }]}
          >
            <Text variant="mono" tone="secondary">
              {t}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  input: { flex: 1, minWidth: 0, fontSize: 15, lineHeight: 20, padding: 0 },
  tokens: { gap: 6 },
  token: { height: 30, paddingHorizontal: 10, borderRadius: 10, justifyContent: 'center' },
});
