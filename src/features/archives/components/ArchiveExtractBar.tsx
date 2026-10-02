import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomBar } from '@/components/layout/BottomBar';
import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes, plural } from '@/lib/format';
import { useTheme } from '@/theme';

/** Props for `ArchiveExtractBar`. */
export interface ArchiveExtractBarProps {
  /** Selected rows. */
  count: number;
  /** Bytes the selection extracts. */
  bytes: number;
  onExtractAll: () => void;
  onExtractSelected: () => void;
}

/** Floating "Extract all" / "Extract selected" bar of the archive browser. */
export function ArchiveExtractBar({ count, bytes, onExtractAll, onExtractSelected }: ArchiveExtractBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const none = count === 0;
  return (
    <BottomBar bottom={insets.bottom + 24} accessibilityRole="toolbar" accessibilityLabel="Extract" style={styles.bar}>
      <Pressable accessibilityRole="button" onPress={onExtractAll} style={styles.all}>
        <Icon name="extract" size={18} color={theme.colors.text} />
        <Text variant="body">Extract all</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: none }}
        disabled={none}
        onPress={onExtractSelected}
        style={[styles.selected, { backgroundColor: theme.colors.primary, opacity: none ? 0.4 : 1 }]}
      >
        <Text variant="body" color={theme.colors.onPrimary} style={{ fontFamily: theme.type.label.fontFamily }}>
          Extract selected
        </Text>
        <View>
          <Text variant="mono" color={theme.colors.onPrimary} style={styles.size}>
            {none ? 'Nothing selected' : `${plural(count, 'item')} · ${formatBytes(bytes)}`}
          </Text>
        </View>
      </Pressable>
    </BottomBar>
  );
}

const styles = StyleSheet.create({
  bar: { height: 72, borderRadius: 36, paddingHorizontal: 8, gap: 8 },
  all: { height: 56, paddingHorizontal: 18, borderRadius: 28, flexDirection: 'row', alignItems: 'center', gap: 8 },
  selected: { flex: 1, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 1 },
  size: { fontSize: 11, opacity: 0.7 },
});
