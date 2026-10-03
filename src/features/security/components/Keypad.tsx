import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `Keypad`. */
export interface KeypadProps {
  onDigit: (digit: string) => void;
  onDelete: () => void;
  /** Bottom-left key; hidden when omitted (VaultSetup shows "Clear" once something is typed). */
  onClear?: () => void;
  disabled?: boolean;
}

const ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
];

/** 3×4 number pad (VaultSetup / Vault artboards): round digit keys, Clear and delete. */
export function Keypad({ onDigit, onDelete, onClear, disabled }: KeypadProps) {
  const theme = useTheme();
  const key = (d: string) => (
    <Pressable
      key={d}
      accessibilityRole="button"
      accessibilityLabel={`Digit ${d}`}
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync();
        onDigit(d);
      }}
      style={({ pressed }) => [
        styles.key,
        { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.surface, borderColor: theme.colors.border, opacity: disabled ? 0.4 : 1 },
      ]}
    >
      <Text variant="title" style={styles.digit}>
        {d}
      </Text>
    </Pressable>
  );
  return (
    <View style={styles.pad}>
      {ROWS.map((row) => (
        <View key={row[0]} style={styles.row}>
          {row.map(key)}
        </View>
      ))}
      <View style={styles.row}>
        <Pressable accessibilityRole="button" accessibilityLabel="Clear" disabled={!onClear || disabled} onPress={onClear} style={styles.key}>
          {onClear && (
            <Text variant="callout" tone="secondary">
              Clear
            </Text>
          )}
        </Pressable>
        {key('0')}
        <Pressable accessibilityRole="button" accessibilityLabel="Delete digit" disabled={disabled} onPress={onDelete} style={styles.key}>
          <Icon name="backspace" size={24} color={theme.colors.textSecondary} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  pad: { gap: 12, alignSelf: 'center' },
  row: { flexDirection: 'row', gap: 22 },
  key: { width: 72, height: 72, borderRadius: 36, borderWidth: 1, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
  digit: { fontSize: 26, lineHeight: 32 },
});
