import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

/** Props for `PinnedChips`. */
export interface PinnedChipsProps {
  /** Visibility from `useStickyChips`. */
  style: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Takes touches only while shown, so it never blocks the title underneath. */
  pinned: boolean;
  /** The chip bar. */
  children: ReactNode;
}

/** The filter chips held under the top bar once the large title has scrolled away. */
export function PinnedChips({ style, pinned, children }: PinnedChipsProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Animated.View
      pointerEvents={pinned ? 'auto' : 'none'}
      importantForAccessibility={pinned ? 'auto' : 'no-hide-descendants'}
      // Starts on the top bar's hairline so only this one's line shows.
      style={[
        styles.root,
        { top: insets.top + 64 - StyleSheet.hairlineWidth, paddingHorizontal: theme.space.gutter, backgroundColor: theme.colors.ground, borderBottomColor: theme.colors.separator },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, borderBottomWidth: StyleSheet.hairlineWidth },
});
