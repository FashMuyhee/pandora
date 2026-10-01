import type { ReactNode } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated from 'react-native-reanimated';

import { bottomBarExiting, useBottomBarEntrance } from '@/lib/motion';
import { useTheme } from '@/theme';

/** Props for `BottomBar`. */
export interface BottomBarProps {
  /** Distance from the bottom of the screen, in px. */
  bottom: number;
  /** The bar's own look (height, radius, colours, padding, layout of its children). */
  style?: StyleProp<ViewStyle>;
  /** Spoken name of the bar, e.g. "Clipboard". */
  accessibilityLabel?: string;
  accessibilityRole?: 'toolbar';
  children: ReactNode;
}

/**
 * Floating bar at the bottom of a screen (selection actions, paste bar, Trash actions). Rises in
 * after the dock has left and fades down on removal.
 *
 * Two views on purpose: the outer one owns positioning and the exit layout animation, the inner
 * one owns the animated entrance. Putting both on one view lets the layout animation overwrite
 * the entrance's opacity/transform (Reanimated warns about exactly that).
 */
export function BottomBar({ bottom, style, accessibilityLabel, accessibilityRole, children }: BottomBarProps) {
  const theme = useTheme();
  const entrance = useBottomBarEntrance(theme.reduceMotion);
  return (
    <Animated.View exiting={bottomBarExiting(theme.reduceMotion)} pointerEvents="box-none" style={[styles.anchor, { bottom }]}>
      <Animated.View
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole}
        style={[
          {
            backgroundColor: theme.colors.sheet,
            borderColor: theme.colors.dock.border,
            boxShadow: theme.scheme === 'amoled' ? undefined : theme.isDark ? '0 16px 40px rgba(0,0,0,0.6)' : '0 10px 28px rgba(10,10,12,0.10)',
          },
          styles.bar,
          style,
          entrance,
        ]}
      >
        {children}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 16, right: 16 },
  bar: { borderWidth: 1, flexDirection: 'row', alignItems: 'center' },
});
