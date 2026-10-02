import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackButton } from '@/components/ui/BackButton';
import { RoundButton } from '@/components/ui/RoundButton';
import { CollapsedTitle } from '@/features/browse/components/CollapsedTitle';
import { useTheme } from '@/theme';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `CategoryTopBar`. */
export interface CategoryTopBarProps {
  title: string;
  /** Count and size line for the compact title. */
  subtitle: string;
  /** Compact title fade/rise (from `useCollapsingHeader`). */
  titleStyle: AnimatedViewStyle;
  /** Bottom hairline that appears once content scrolls under the bar. */
  dividerStyle: AnimatedViewStyle;
  /** Shows the View options button when set. */
  onViewOptions?: () => void;
}

/**
 * Fixed top bar of a category screen, like the folder screen's: back on the left, a compact
 * title that appears once the large title scrolls away, and View options on the right (when the screen has them).
 */
export function CategoryTopBar({ title, subtitle, titleStyle, dividerStyle, onViewOptions }: CategoryTopBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: insets.top + 16, height: insets.top + 64 }]}>
      <BackButton />
      <CollapsedTitle title={title} subtitle={subtitle} style={titleStyle} />
      {onViewOptions ? <RoundButton icon="viewOptions" label="View options" onPress={onViewOptions} /> : <View style={styles.spacer} />}
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { paddingLeft: 8, paddingRight: 12, flexDirection: 'row', alignItems: 'center', gap: 2 },
  // Keeps the compact title centred-ish when there is no button on the right.
  spacer: { width: 40 },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
