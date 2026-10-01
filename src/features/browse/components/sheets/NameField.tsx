import type { Ref } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { ClearButton } from '@/components/ui/ClearButton';
import { IconWell } from '@/components/ui/IconWell';
import { useTheme } from '@/theme';

import type { NewKind } from '../../types';
import type { NameTone } from '../../utils/validateName';

/** Native ID of the "Name" label, so the input can reference it. */
export const NAME_LABEL_ID = 'new-item-name';
const MAX_NAME = 255;

/** Props for `NameField`. */
export interface NameFieldProps {
  ref?: Ref<TextInput>;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  kind: NewKind;
  /** Validation tone; "bad" turns the ring red. */
  tone: NameTone;
}

/** Name input of the New item sheet: kind tile, text field and clear button inside a focus ring. */
export function NameField({ ref, value, onChange, onSubmit, kind, tone }: NameFieldProps) {
  const theme = useTheme();
  const tile = kind === 'folder' ? theme.colors.kinds.folder : theme.colors.kinds.doc;
  const ring = tone === 'bad' ? theme.colors.danger : theme.colors.accent;
  return (
    <View style={[styles.box, { backgroundColor: theme.colors.control, borderColor: ring, boxShadow: `0 0 0 4px ${ring}${tone === 'bad' ? '29' : '24'}` }]}>
      <IconWell icon={kind === 'folder' ? 'folder' : 'document'} size={32} radius={10} iconSize={18} background={tile.bg} color={tile.fg} />
      <TextInput
        ref={ref}
        accessibilityLabelledBy={NAME_LABEL_ID}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={kind === 'folder' ? 'Folder name' : 'notes.txt'}
        placeholderTextColor={theme.colors.textTertiary}
        autoCorrect={false}
        autoCapitalize="sentences"
        maxLength={MAX_NAME}
        returnKeyType="done"
        cursorColor={theme.colors.accent}
        selectionColor={`${theme.colors.accent}55`}
        style={[theme.type.body, styles.input, { color: theme.colors.text }]}
      />
      {value.length > 0 && <ClearButton accessibilityLabel="Clear name" background={theme.colors.border} onPress={() => onChange('')} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 54, borderRadius: 16, borderWidth: 1.5, flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 12, paddingRight: 8 },
  input: { flex: 1, fontSize: 16, padding: 0 },
});
