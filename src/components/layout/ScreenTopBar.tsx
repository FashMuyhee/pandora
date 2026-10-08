import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Height of the bar's content row, under the status bar. */
export const SCREEN_TOP_BAR_HEIGHT = 56;

/** Props for `ScreenTopBar`. */
export interface ScreenTopBarProps {
  /** Row content (brand, title, actions); none leaves just a status-bar scrim. */
  children?: ReactNode;
  /** Hairline visibility from `useScrollDivider`. */
  dividerStyle: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
}

/**
 * Fixed bar over a tab screen's scroller: paints the status-bar area in the ground colour so
 * content never scrolls under the clock, holds an optional row that stays reachable, and shows a
 * hairline once content scrolls beneath it.
 */
export function ScreenTopBar({ children, dividerStyle }: ScreenTopBarProps) {
  const theme = useTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        { paddingTop: top, height: top + (children ? SCREEN_TOP_BAR_HEIGHT : 0), paddingHorizontal: theme.space.gutter, backgroundColor: theme.colors.ground },
      ]}
    >
      {children}
      <Animated.View pointerEvents="none" style={[styles.divider, { backgroundColor: theme.colors.separator }, dividerStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1, justifyContent: 'center' },
  divider: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth },
});
