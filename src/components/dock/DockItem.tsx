import * as Haptics from 'expo-haptics';
import { use, useEffect } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

import { DOCK } from './constants';
import { DockContext } from './DockContext';

/** Props for `DockItem`. */
export interface DockItemProps extends Omit<PressableProps, 'children'> {
  /** Route name; matches the TabTrigger name. */
  name: string;
  label: string;
  icon: IconName;
  /** Injected by TabTrigger when used with `asChild`. */
  isFocused?: boolean;
  /** Injected by TabTrigger; unused (navigation happens through `onPress`). */
  href?: string;
}

/**
 * One tab in the `GlassDock`: an icon that expands to icon + label when focused. Its width
 * comes from the dock's layout so all items spring in step.
 */
export function DockItem({ name, label, icon, isFocused = false, href: _href, onPress, ...rest }: DockItemProps) {
  const theme = useTheme();
  const ctx = use(DockContext);
  const { dock } = theme.colors;
  const setFocused = ctx?.setFocused;
  const width = ctx?.widthOf(name) ?? DOCK.item;
  const spring = theme.reduceMotion ? null : theme.springs.dock;

  useEffect(() => {
    if (isFocused) setFocused?.(name);
  }, [isFocused, name, setFocused]);

  const widthStyle = useAnimatedStyle(() => ({ width: spring ? withSpring(width, spring) : width }), [width, spring]);
  // The pill slides under the new tab over a few frames: the active-colour icon fades in as it
  // arrives (and out as it leaves) instead of switching instantly, so no tab ever shows the
  // pill's ink on the bare glass or the glass ink on the pill.
  const activeStyle = useAnimatedStyle(
    () => ({ opacity: theme.reduceMotion ? (isFocused ? 1 : 0) : withTiming(isFocused ? 1 : 0, { duration: SWAP_MS, easing: Easing.inOut(Easing.quad) }) }),
    [isFocused, theme.reduceMotion],
  );

  return (
    <Animated.View style={[styles.clip, widthStyle]}>
      <Pressable
        {...rest}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: isFocused }}
        onPress={(e) => {
          if (!isFocused) Haptics.selectionAsync();
          onPress?.(e);
        }}
        style={({ pressed }) => [
          styles.item,
          { paddingLeft: isFocused ? DOCK.pad : (DOCK.item - DOCK.icon) / 2, opacity: pressed && !isFocused ? 0.7 : 1 },
        ]}
      >
        <View style={styles.icon}>
          <Icon name={icon} size={DOCK.icon} color={dock.inactiveForeground} strokeWidth={1.9} />
          <Animated.View style={[StyleSheet.absoluteFill, activeStyle]}>
            <Icon name={icon} size={DOCK.icon} color={dock.activeForeground} strokeWidth={1.9} />
          </Animated.View>
        </View>
        {isFocused && (
          <Animated.Text
            entering={theme.reduceMotion ? undefined : FadeIn.delay(DOCK.labelDelay).duration(160)}
            numberOfLines={1}
            style={[theme.type.label, { color: dock.activeForeground }]}
          >
            {label}
          </Animated.Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** Crossfade of an icon's colours, about as long as the pill takes to arrive. */
const SWAP_MS = 220;

const styles = StyleSheet.create({
  icon: { width: DOCK.icon, height: DOCK.icon },
  clip: { height: DOCK.item, overflow: 'hidden', borderRadius: DOCK.item / 2 },
  // Wider than any item; the animated clip above sets the visible width.
  item: { height: DOCK.item, flexDirection: 'row', alignItems: 'center', gap: DOCK.labelGap, width: 400 },
});
