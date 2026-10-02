import { StyleSheet, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';

type AnimatedViewStyle = StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;

/** Props for `TrashHeader`. */
export interface TrashHeaderProps {
  /** Scroll-linked fade/shrink of the large title (from `useCollapsingHeader`). */
  titleStyle: AnimatedViewStyle;
  /** Reports where the large title ends, so the top bar knows when to take over. */
  onTitleLayout: (e: LayoutChangeEvent) => void;
}

/** The "Tools / Trash" breadcrumb and large title; collapses into the top bar on scroll. */
export function TrashHeader({ titleStyle, onTitleLayout }: TrashHeaderProps) {
  return (
    <Animated.View onLayout={onTitleLayout} style={[styles.titles, titleStyle]}>
      <Text variant="subhead" tone="tertiary">
        Tools / Trash
      </Text>
      <Text variant="largeTitle" accessibilityRole="header" style={styles.title}>
        Trash
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Scale from the left edge so the title shrinks toward where the compact title appears.
  titles: { paddingHorizontal: 8, paddingTop: 10, paddingBottom: 16, transformOrigin: 'left center' },
  title: { marginTop: 4 },
});
