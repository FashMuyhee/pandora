import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/ui/Icon';
import { Text } from '@/components/ui/Text';
import { formatBytes } from '@/lib/format';
import { useTheme } from '@/theme';

import { selectionTitle } from '../../utils/selection';

/** Props for `SelectionTopBar`. */
export interface SelectionTopBarProps {
  count: number;
  /** Total bytes of selected files (0 hides the size). */
  bytes: number;
  /** Every visible entry is selected: the pill offers "Clear" instead of "Select all". */
  allSelected: boolean;
  onExit: () => void;
  onToggleAll: () => void;
}

/** Top bar in selection mode (Selection artboard): ×, "3 selected", total size, Select all. */
export function SelectionTopBar({ count, bytes, allSelected, onExit, onToggleAll }: SelectionTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      entering={theme.reduceMotion ? undefined : FadeIn.duration(160)}
      style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Exit selection"
        onPress={onExit}
        style={({ pressed }) => [styles.exit, { backgroundColor: pressed ? theme.colors.pressed : 'transparent' }]}
      >
        <Icon name="close" size={22} color={theme.colors.text} strokeWidth={1.9} />
      </Pressable>
      <View style={styles.titles} accessibilityLiveRegion="polite">
        <Text variant="title" tabular style={styles.title}>
          {selectionTitle(count)}
        </Text>
        {bytes > 0 && (
          <Text variant="mono" tone="secondary">
            {formatBytes(bytes)}
          </Text>
        )}
      </View>
      <Pressable
        accessibilityRole="button"
        onPress={onToggleAll}
        style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
      >
        <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
          {allSelected ? 'Clear' : 'Select all'}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 8, paddingRight: 12 },
  exit: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  titles: { flex: 1, flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  title: { fontSize: 22, lineHeight: 28, letterSpacing: -0.6 },
  pill: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center' },
});
