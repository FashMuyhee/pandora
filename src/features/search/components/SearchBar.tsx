import { StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { ClearButton } from '@/components/ui/ClearButton';
import { Icon } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

/** Props for `SearchBar`. */
export interface SearchBarProps {
  value: string;
  onChange: (text: string) => void;
}

/** Back button plus the autofocused search field with a clear button. */
export function SearchBar({ value, onChange }: SearchBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.row, { paddingTop: insets.top + 16 }]}>
      <BackButton accessibilityLabel="Close search" />
      <View style={[styles.field, { backgroundColor: theme.colors.control, borderColor: theme.colors.accent }]}>
        <Icon name="search" size={18} color={theme.colors.textSecondary} strokeWidth={1.9} />
        <TextInput
          autoFocus
          value={value}
          onChangeText={onChange}
          accessibilityLabel="Search files"
          placeholder="Search files"
          placeholderTextColor={theme.colors.textTertiary}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          cursorColor={theme.colors.accent}
          style={[theme.type.body, styles.input, { color: theme.colors.text }]}
        />
        {value.length > 0 && <ClearButton accessibilityLabel="Clear query" onPress={() => onChange('')} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: 8, paddingRight: 20 },
  field: { flex: 1, height: 50, borderRadius: 25, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 16, paddingRight: 6 },
  input: { flex: 1, fontSize: 16, padding: 0 },
});
