import type { ReactNode } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme';

/** Props for `ViewerChrome`. */
export interface ViewerChromeProps {
  visible: boolean;
  /** Where the block sits (absolute position). */
  style: ViewStyle;
  /** Pixels it slides by while hiding (negative: up). */
  offset: number;
  children: ReactNode;
}

/** A block of viewer controls that fades and slides away when the picture is tapped. */
export function ViewerChrome({ visible, style, offset, children }: ViewerChromeProps) {
  const theme = useTheme();
  const animated = useAnimatedStyle(() => {
    const duration = theme.reduceMotion ? 0 : 220;
    return {
      opacity: withTiming(visible ? 1 : 0, { duration }),
      transform: [{ translateY: withTiming(visible ? 0 : offset, { duration }) }],
    };
  });
  return (
    <Animated.View pointerEvents={visible ? 'box-none' : 'none'} style={[styles.base, style, animated]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { position: 'absolute', left: 0, right: 0 },
});
