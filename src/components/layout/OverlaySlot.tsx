import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * Always-mounted, touch-transparent full-screen container for one conditional overlay (bars,
 * toasts, snackbars, the create button).
 *
 * Why: on Fabric, an element with a Reanimated `exiting` animation stays in the native tree
 * while it animates out. If siblings mount meanwhile, the parent's child indexes drift and the
 * native insert fails ("addViewAt: failed to insert view"). Giving each animated overlay its own
 * permanent slot keeps the screen's child count stable, and the animated element is the slot's
 * only child.
 */
export function OverlaySlot({ children }: { children: ReactNode }) {
  return (
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      {children}
    </View>
  );
}
