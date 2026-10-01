import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { bottomBarExiting, useBottomBarEntrance } from '@/lib/motion';
import { useTheme } from '@/theme';

/** Props for `TrashSelectionBar`. */
export interface TrashSelectionBarProps {
  count: number;
  bytes: number;
  /** Delete forever was tapped once and now asks for a confirming tap. */
  confirming: boolean;
  onRestore: () => void;
  onDelete: () => void;
}

/** Floating bar while selecting in Trash: count and size, Restore, and Delete forever (tap twice). */
export function TrashSelectionBar({ count, bytes, confirming, onRestore, onDelete }: TrashSelectionBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const entrance = useBottomBarEntrance(theme.reduceMotion);
  return (
    <Animated.View
      exiting={bottomBarExiting(theme.reduceMotion)}
      accessibilityRole="toolbar"
      style={[styles.bar, { bottom: insets.bottom + 24, backgroundColor: theme.colors.sheet, borderColor: theme.colors.dock.border }, entrance]}
    >
      <View style={styles.text}>
        <Text variant="label" style={styles.count}>
          {count} selected
        </Text>
        <Text variant="mono" tone="secondary" numberOfLines={1}>
          {formatBytes(bytes)}
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={count === 0}
        onPress={onRestore}
        style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.primary, opacity: count === 0 ? 0.4 : pressed ? 0.85 : 1 }]}
      >
        <Icon name="restore" size={16} color={theme.colors.onPrimary} strokeWidth={2} />
        <Text variant="label" color={theme.colors.onPrimary}>
          Restore
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityHint={confirming ? 'Deletes the selected items permanently' : 'Tap again to confirm'}
        disabled={count === 0}
        onPress={onDelete}
        style={({ pressed }) => [
          styles.button,
          { backgroundColor: confirming ? theme.colors.danger : theme.colors.dangerSoft, opacity: count === 0 ? 0.4 : pressed ? 0.85 : 1 },
        ]}
      >
        <Text variant="label" color={confirming ? theme.colors.onPrimary : theme.colors.danger}>
          {confirming ? 'Tap to confirm' : 'Delete forever'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', left: 16, right: 16, height: 72, borderRadius: 36, borderWidth: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 20, paddingRight: 10 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  count: { fontSize: 15 },
  button: { height: 48, paddingHorizontal: 14, borderRadius: 24, flexDirection: 'row', alignItems: 'center', gap: 6 },
});
