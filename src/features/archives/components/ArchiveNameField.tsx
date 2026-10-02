import { StyleSheet, TextInput } from 'react-native';

import { FieldBox } from '@/components/ui/FieldBox';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `ArchiveNameField`. */
export interface ArchiveNameFieldProps {
  value: string;
  onChange: (text: string) => void;
  /** Extension the format adds, shown after the field (".zip"). */
  ext: string;
  invalid: boolean;
}

/** Archive name input with the format's extension beside it (Compress artboard). */
export function ArchiveNameField({ value, onChange, ext, invalid }: ArchiveNameFieldProps) {
  const theme = useTheme();
  return (
    <FieldBox invalid={invalid}>
      <TextInput
        accessibilityLabel="Archive name"
        value={value}
        onChangeText={onChange}
        autoCorrect={false}
        autoCapitalize="none"
        maxLength={240}
        returnKeyType="done"
        cursorColor={theme.colors.accent}
        selectionColor={`${theme.colors.accent}55`}
        style={[theme.type.body, styles.input, { color: theme.colors.text }]}
      />
      <Text variant="mono" tone="tertiary" style={styles.ext}>
        {ext}
      </Text>
    </FieldBox>
  );
}

const styles = StyleSheet.create({
  input: { flex: 1, minWidth: 0, fontSize: 16, padding: 0 },
  ext: { fontSize: 14, paddingRight: 8 },
});
