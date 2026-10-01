import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import type { ExtensionWarning } from '../../../utils/renameName';

/** Amber note about changing a file's extension (Rename artboard). */
export function ExtensionNote({ warning }: { warning: ExtensionWarning }) {
  const theme = useTheme();
  const amber = theme.colors.warning;
  return (
    <View
      accessibilityRole="text"
      style={[styles.note, { backgroundColor: `${amber}${warning.strong ? '22' : '12'}`, borderColor: `${amber}${warning.strong ? '66' : '33'}` }]}
    >
      <Icon name="warn" size={20} color={amber} />
      <View style={styles.text}>
        <Text variant="label" color={amber}>
          {warning.title}
        </Text>
        <Text variant="subhead" tone="secondary">
          {warning.body}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  note: { flexDirection: 'row', gap: 12, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 16, borderWidth: 1 },
  text: { flex: 1, gap: 2 },
});
