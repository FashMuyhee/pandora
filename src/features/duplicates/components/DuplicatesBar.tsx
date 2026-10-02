import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomBar } from '@/components/layout/BottomBar';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes, formatCount } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `DuplicatesBar`. */
export interface DuplicatesBarProps {
  /** Copies that would go to the Trash. */
  count: number;
  bytes: number;
  busy: boolean;
  onTrash: () => void;
}

/** "113 copies selected · To Trash for 30 days" with a "Free 1.8 GB" button (Duplicates artboard). */
export function DuplicatesBar({ count, bytes, busy, onTrash }: DuplicatesBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const disabled = count === 0 || busy;
  return (
    <BottomBar bottom={insets.bottom + 24} accessibilityRole="toolbar" style={styles.bar}>
      <View style={styles.text}>
        <Text variant="label" tabular style={styles.count}>
          {formatCount(count)} {count === 1 ? 'copy' : 'copies'} selected
        </Text>
        <Text variant="caption" tone="secondary" numberOfLines={1}>
          To Trash for 30 days
        </Text>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Move ${count} copies to Trash, freeing ${formatBytes(bytes)}`}
        disabled={disabled}
        onPress={onTrash}
        style={({ pressed }) => [styles.button, { backgroundColor: theme.colors.primary, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}
      >
        <Icon name="trash" size={16} color={theme.colors.onPrimary} strokeWidth={2} />
        <Text variant="label" color={theme.colors.onPrimary}>
          Free {formatBytes(bytes)}
        </Text>
      </Pressable>
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  bar: { height: 72, borderRadius: 36, gap: 8, paddingLeft: 20, paddingRight: 10 },
  text: { flex: 1, minWidth: 0, gap: 2 },
  count: { fontSize: 15 },
  button: { height: 52, paddingHorizontal: 18, borderRadius: 26, flexDirection: 'row', alignItems: 'center', gap: 8 },
});
