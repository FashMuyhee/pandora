import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomBar } from '@/components/layout/BottomBar';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `VaultSelectionBar`. */
export interface VaultSelectionBarProps {
  count: number;
  /** Delete was tapped once and waits for a confirming tap. */
  confirming: boolean;
  onClear: () => void;
  onMoveOut: () => void;
  onShare: () => void;
  onDelete: () => void;
}

/** Floating bar while selecting in the vault: count, Clear, then Move out, Share and Delete. */
export function VaultSelectionBar({ count, confirming, onClear, onMoveOut, onShare, onDelete }: VaultSelectionBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const action = (label: string, icon: IconName, onPress: () => void, color: string) => (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [styles.action, { opacity: pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={20} color={color} />
      <Text variant="micro" color={color}>
        {label}
      </Text>
    </Pressable>
  );
  return (
    <BottomBar bottom={insets.bottom + 24} accessibilityRole="toolbar" style={styles.bar}>
      <View style={styles.text}>
        <Text variant="label" style={styles.count}>
          {count} selected
        </Text>
        <Pressable accessibilityRole="button" onPress={onClear} hitSlop={8}>
          <Text variant="caption" color={theme.colors.accent}>
            Clear
          </Text>
        </Pressable>
      </View>
      {action('Move out', 'move', onMoveOut, theme.colors.text)}
      {action('Share', 'share', onShare, theme.colors.text)}
      {action(confirming ? 'Confirm' : 'Delete', 'trash', onDelete, theme.colors.danger)}
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  bar: { height: 72, borderRadius: 36, gap: 4, paddingLeft: 22, paddingRight: 12 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  count: { fontSize: 15 },
  action: { width: 64, height: 56, alignItems: 'center', justifyContent: 'center', gap: 4 },
});
