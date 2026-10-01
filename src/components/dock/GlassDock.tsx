import { BlurView } from 'expo-blur';
import type { ReactNode, RefObject } from 'react';
import { StyleSheet, Text as RNText, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme';

import { DOCK } from './constants';
import { DockContext } from './DockContext';
import { useDockHidden } from './DockVisibility';
import { useDockLayout, type DockTab } from './useDockLayout';

// Re-exported so the tab layout imports everything dock-related from one file.
export type { DockTab } from './useDockLayout';
export { DockItem, type DockItemProps } from './DockItem';

/** Props for `GlassDock`. */
export interface GlassDockProps {
  /** The view behind the dock; Android blurs this target. */
  blurTarget: RefObject<View | null>;
  /** Tabs in order, for layout maths (the TabTriggers are the children). */
  tabs: DockTab[];
  children: ReactNode;
}

/**
 * Floating glass dock from the Home artboard: a 64 px blurred pill 24 px above the bottom inset.
 * Labels are measured once off-screen; `useDockLayout` turns them into widths that spring.
 * Slides away while a screen hides it (`useHideDock`), e.g. for the selection action bar.
 */
export function GlassDock({ blurTarget, tabs, children }: GlassDockProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { pillX, pillW, dockW, shiftX, ready, widthOf, setFocused, onLabelMeasured } = useDockLayout(tabs);

  const spring = theme.reduceMotion ? null : theme.springs.dock;
  const to = (v: number) => {
    'worklet';
    return spring ? withSpring(v, spring) : v;
  };
  const hidden = useDockHidden();
  const offscreen = theme.size.dockHeight + theme.size.dockBottom + insets.bottom + 24;
  const hideStyle = useAnimatedStyle(() => {
    const y = hidden ? offscreen : 0;
    return {
      opacity: withTiming(hidden ? 0 : 1, { duration: 160 }),
      transform: [{ translateY: theme.reduceMotion ? y : withSpring(y, theme.springs.smooth) }],
    };
  }, [hidden, offscreen, theme.reduceMotion]);
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: to(pillX) }], width: to(pillW) }), [pillX, pillW, spring]);
  const dockStyle = useAnimatedStyle(() => ({ width: to(dockW), transform: [{ translateX: to(shiftX) }] }), [dockW, shiftX, spring]);

  const { dock } = theme.colors;
  const height = theme.size.dockHeight;
  const shadow = theme.scheme === 'amoled' ? 'none' : theme.isDark ? '0 16px 40px rgba(0,0,0,0.55)' : '0 10px 28px rgba(10,10,12,0.08)';

  return (
    <Animated.View
      pointerEvents={hidden ? 'none' : 'box-none'}
      style={[styles.anchor, { bottom: insets.bottom + theme.size.dockBottom }, hideStyle]}
    >
      {/* Hidden label measurements. */}
      <View style={styles.measure} pointerEvents="none" aria-hidden>
        {tabs.map((t) => (
          <RNText key={t.name} style={theme.type.label} onLayout={(e) => onLabelMeasured(t.name, e.nativeEvent.layout.width)}>
            {t.label}
          </RNText>
        ))}
      </View>

      <Animated.View style={[{ height, borderRadius: height / 2, boxShadow: shadow, opacity: ready ? 1 : 0 }, dockStyle]}>
        <View style={[styles.dock, { height, borderRadius: height / 2, borderColor: dock.border }]}>
          <BlurView
            blurTarget={blurTarget}
            blurMethod="dimezisBlurViewSdk31Plus"
            intensity={60}
            tint={theme.isDark ? 'dark' : 'light'}
            style={[StyleSheet.absoluteFill, { backgroundColor: dock.background }]}
          />
          <View style={styles.row}>
            <Animated.View style={[styles.pill, { backgroundColor: dock.activeBackground }, pillStyle]} />
            <DockContext value={{ setFocused, widthOf }}>{children}</DockContext>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  measure: { position: 'absolute', opacity: 0, flexDirection: 'row', alignItems: 'flex-start' },
  dock: { overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, justifyContent: 'center', paddingHorizontal: DOCK.inset },
  row: { flexDirection: 'row', alignItems: 'center', gap: DOCK.gap },
  pill: { position: 'absolute', left: 0, height: DOCK.item, borderRadius: DOCK.item / 2 },
});
