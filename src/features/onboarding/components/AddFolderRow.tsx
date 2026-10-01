import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Dashed "+ Add a folder" row at the end of the granted list; opens the picker. */
export function AddFolderRow({ onPress }: { onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
    >
      <View style={[styles.well, { borderColor: theme.colors.accentInk }]}>
        <Icon name="plus" size={18} color={theme.colors.accent} strokeWidth={2} />
      </View>
      <Text variant="body" color={theme.colors.accent} style={{ fontFamily: theme.type.label.fontFamily }}>
        Add a folder
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { height: 64, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16 },
  well: { width: 40, height: 40, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
});
