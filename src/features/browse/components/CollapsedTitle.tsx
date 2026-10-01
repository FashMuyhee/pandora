import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { type AnimatedStyle } from 'react-native-reanimated';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `CollapsedTitle`. */
export interface CollapsedTitleProps {
  title: string;
  /** Second line, e.g. "24 items · 1.2 GB". */
  subtitle: string;
  /** Scroll-linked fade/rise from `useCollapsingHeader`. */
  style: StyleProp<AnimatedStyle<StyleProp<ViewStyle>>>;
}

/**
 * Compact folder name and summary that appear in the top bar once the large title has scrolled
 * away. Hidden from screen readers, since it repeats the large title.
 */
export function CollapsedTitle({ title, subtitle, style }: CollapsedTitleProps) {
  const theme = useTheme();
  return (
    <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" aria-hidden style={[styles.root, style]}>
      <Text variant="body" numberOfLines={1} style={{ fontFamily: theme.type.label.fontFamily, fontSize: 16 }}>
        {title}
      </Text>
      <Text variant="caption" tone="tertiary" numberOfLines={1} tabular>
        {subtitle}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, minWidth: 0, justifyContent: 'center', paddingHorizontal: 6 },
});
