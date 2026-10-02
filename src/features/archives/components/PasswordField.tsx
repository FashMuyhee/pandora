import { useState, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput } from 'react-native';

import { FieldBox } from '@/components/ui/FieldBox';
import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

/** Props for `PasswordField`. */
export interface PasswordFieldProps {
  ref?: Ref<TextInput>;
  value: string;
  onChange: (text: string) => void;
  onSubmit?: () => void;
  invalid?: boolean;
  /** Spoken label of the input. */
  accessibilityLabel?: string;
}

/** Password input in Geist Mono with a show / hide eye (Compress and Archive password artboards). */
export function PasswordField({ ref, value, onChange, onSubmit, invalid, accessibilityLabel = 'Password' }: PasswordFieldProps) {
  const theme = useTheme();
  const [shown, setShown] = useState(false);
  return (
    <FieldBox invalid={invalid}>
      <TextInput
        ref={ref}
        accessibilityLabel={accessibilityLabel}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        secureTextEntry={!shown}
        autoCorrect={false}
        autoCapitalize="none"
        autoComplete="off"
        returnKeyType="done"
        cursorColor={theme.colors.accent}
        selectionColor={`${theme.colors.accent}55`}
        style={[theme.type.mono, styles.input, { color: theme.colors.text }]}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={shown ? 'Hide password' : 'Show password'}
        accessibilityState={{ selected: shown }}
        onPress={() => setShown((s) => !s)}
        style={styles.eye}
      >
        <Icon name="eye" size={20} color={theme.colors.textSecondary} />
      </Pressable>
    </FieldBox>
  );
}

const styles = StyleSheet.create({
  input: { flex: 1, minWidth: 0, fontSize: 16, lineHeight: 22, letterSpacing: 0.5, padding: 0 },
  eye: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
