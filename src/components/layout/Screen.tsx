import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { SCREEN_TOP_BAR_HEIGHT, ScreenTopBar } from './ScreenTopBar';
import { useScrollDivider } from './useScrollDivider';

/** Props for `Screen`. */
export interface ScreenProps {
  children: ReactNode;
  /** Vertical space between direct children in px (default 28). */
  gap?: number;
  /** Row pinned at the top (e.g. Home's brand + Search/Settings); it stays put while content scrolls. */
  topBar?: ReactNode;
}

/**
 * Scrollable tab screen: ground colour, 20 px gutters, room for the floating dock. The status-bar
 * area is always covered (edge-to-edge would otherwise show content under the clock), and an
 * optional `topBar` row stays pinned with a hairline that appears once content scrolls under it.
 */
export function Screen({ children, gap = 28, topBar }: ScreenProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { scrollRef, dividerStyle } = useScrollDivider();
  const dockClearance = theme.size.dockHeight + theme.size.dockBottom + 42;
  const barHeight = topBar ? SCREEN_TOP_BAR_HEIGHT : 0;

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.ground }]}>
      <Animated.ScrollView
        ref={scrollRef}
        contentContainerStyle={[
          styles.content,
          {
            gap,
            paddingTop: insets.top + barHeight + (topBar ? theme.space.sm : theme.space.xl),
            paddingBottom: insets.bottom + dockClearance,
            paddingHorizontal: theme.space.gutter,
          },
        ]}
      >
        {children}
      </Animated.ScrollView>
      <ScreenTopBar dividerStyle={dividerStyle}>{topBar}</ScreenTopBar>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { flexGrow: 1 },
});
