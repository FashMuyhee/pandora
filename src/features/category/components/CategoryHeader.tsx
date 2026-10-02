import type { ReactNode } from 'react';
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';

/** Props for `CategoryHeader`. */
export interface CategoryHeaderProps {
  title: string;
  /** Count and size line under the title. */
  subtitle: string;
  /** Scroll-linked fade/shrink of the large title (from `useCollapsingHeader`). */
  titleStyle?: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
  /** Reports where the large title ends, so the top bar knows when to take over. */
  onTitleLayout?: (e: LayoutChangeEvent) => void;
  /** Filter chips under the title. */
  children?: ReactNode;
}

/** List header: large category title with its totals (collapses into the top bar on scroll), then the filter chips. */
export function CategoryHeader({ title, subtitle, titleStyle, onTitleLayout, children }: CategoryHeaderProps) {
  return (
    <View>
      <Animated.View onLayout={onTitleLayout} style={[styles.titleBlock, titleStyle]}>
        <Text variant="largeTitle" accessibilityRole="header" numberOfLines={2}>
          {title}
        </Text>
        <Text variant="subhead" tone="secondary" tabular style={styles.summary}>
          {subtitle}
        </Text>
      </Animated.View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  // Scale from the left edge so the title shrinks toward where the compact title appears.
  titleBlock: { paddingTop: 10, transformOrigin: 'left center' },
  summary: { marginTop: 2 },
});
