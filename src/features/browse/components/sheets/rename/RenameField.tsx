import type { Ref } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { FieldBox } from '@/components/ui/FieldBox';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Native ID of the "Name" label, so the input can reference it. */
export const RENAME_LABEL_ID = 'rename-name';

/** Props for `RenameField`. */
export interface RenameFieldProps {
  ref?: Ref<TextInput>;
  value: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
  /** Extension shown as a locked pill after the field ('' hides it). */
  lockedExt: string;
  invalid: boolean;
}

/** Name input of the Rename sheet; a locked extension sits beside it as a pill. */
export function RenameField({ ref, value, onChange, onSubmit, lockedExt, invalid }: RenameFieldProps) {
  const theme = useTheme();
  return (
    <FieldBox invalid={invalid}>
      <TextInput
        ref={ref}
        accessibilityLabelledBy={RENAME_LABEL_ID}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        selectTextOnFocus
        autoCorrect={false}
        autoCapitalize="none"
        maxLength={255}
        returnKeyType="done"
        cursorColor={theme.colors.accent}
        selectionColor={`${theme.colors.accent}55`}
        style={[theme.type.body, styles.input, { color: theme.colors.text }]}
      />
      {lockedExt ? (
        <View accessibilityLabel={`Extension .${lockedExt} locked`} style={[styles.pill, { backgroundColor: theme.colors.surfaceRaised }]}>
          <Icon name="lock" size={14} color={theme.colors.textSecondary} strokeWidth={2} />
          <Text variant="mono" tone="secondary">
            .{lockedExt}
          </Text>
        </View>
      ) : null}
    </FieldBox>
  );
}

const styles = StyleSheet.create({
  input: { flex: 1, minWidth: 0, fontSize: 16, padding: 0 },
  pill: { height: 30, paddingHorizontal: 10, borderRadius: 15, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
