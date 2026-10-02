import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { Text } from '@/components/ui/Text';
import { CollapsedTitle } from '@/features/browse/components/CollapsedTitle';
import { useTheme } from '@/theme';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `TrashTopBar`. */
export interface TrashTopBarProps {
  /** "12 items · 1.4 GB" for the compact title. */
  subtitle: string;
  /** Show the Select all pill (the trash has items). */
  canSelect: boolean;
  allSelected: boolean;
  onToggleAll: () => void;
  /** Compact title fade/rise and bottom hairline (from `useCollapsingHeader`). */
  titleStyle: AnimatedViewStyle;
  dividerStyle: AnimatedViewStyle;
}

/** Fixed top bar of the Trash: back, the compact title once scrolled, and Select all. */
export function TrashTopBar({ subtitle, canSelect, allSelected, onToggleAll, titleStyle, dividerStyle }: TrashTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      <BackButton />
      <CollapsedTitle title="Trash" subtitle={subtitle} style={titleStyle} />
      {canSelect && (
        <Pressable
          accessibilityRole="button"
          onPress={onToggleAll}
          style={({ pressed }) => [styles.pill, { backgroundColor: pressed ? theme.colors.surfaceRaised : theme.colors.control }]}
        >
          <Text variant="callout" style={{ fontFamily: theme.type.label.fontFamily }}>
            {allSelected ? 'Deselect all' : 'Select all'}
          </Text>
        </Pressable>
      )}
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 2, paddingLeft: 8, paddingRight: 12 },
  pill: { height: 36, paddingHorizontal: 14, borderRadius: 18, justifyContent: 'center' },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
