import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `CheckRow`. */
export interface CheckRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
}

/** Square checkbox with a label ("Remember until Pandora is closed"). */
export function CheckRow({ label, checked, onToggle }: CheckRowProps) {
  const theme = useTheme();
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked }} onPress={onToggle} style={styles.row}>
      <View style={[styles.box, { borderColor: checked ? theme.colors.accent : theme.colors.grabber, backgroundColor: checked ? theme.colors.accent : 'transparent' }]}>
        {checked && <Icon name="check" size={14} color={theme.colors.onPrimary} strokeWidth={3} />}
      </View>
      <Text variant="bodyRegular" tone="secondary" style={{ fontSize: 14 }}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 32 },
  box: { width: 22, height: 22, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
});
