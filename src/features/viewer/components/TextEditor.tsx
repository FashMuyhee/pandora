import { StyleSheet, TextInput } from 'react-native';

import { useTheme } from '@/theme';

/** Props for `TextEditor`. */
export interface TextEditorProps {
  value: string;
  onChange: (text: string) => void;
  bottomInset: number;
}

/** Plain monospace editor for the whole file (Edit mode of the text viewer). */
export function TextEditor({ value, onChange, bottomInset }: TextEditorProps) {
  const theme = useTheme();
  return (
    <TextInput
      multiline
      autoFocus
      value={value}
      onChangeText={onChange}
      autoCapitalize="none"
      autoCorrect={false}
      spellCheck={false}
      textAlignVertical="top"
      accessibilityLabel="File contents"
      style={[theme.type.mono, styles.input, { color: theme.colors.text, paddingBottom: bottomInset }]}
    />
  );
}

const styles = StyleSheet.create({
  input: { flex: 1, fontSize: 12, lineHeight: 18, paddingHorizontal: 20, paddingTop: 12 },
});
