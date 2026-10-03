import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `RecoveryAck`. */
export interface RecoveryAckProps {
  checked: boolean;
  onToggle: () => void;
}

/** "I wrote it down on paper" checkbox that unlocks Continue. */
export function RecoveryAck({ checked, onToggle }: RecoveryAckProps) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      onPress={onToggle}
      style={[styles.row, { backgroundColor: checked ? theme.colors.accentSoft : theme.colors.surface, borderColor: checked ? theme.colors.accent : theme.colors.border }]}
    >
      <View style={[styles.box, { borderColor: checked ? theme.colors.accent : theme.colors.textTertiary, backgroundColor: checked ? theme.colors.accent : 'transparent' }]}>
        {checked && <Icon name="check" size={14} color={theme.colors.onPrimary} strokeWidth={3} />}
      </View>
      <Text variant="body">I wrote it down on paper</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, borderRadius: 18, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
