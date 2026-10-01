import * as Haptics from 'expo-haptics';
import { use, useEffect } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withSpring } from 'react-native-reanimated';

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
  const color = isFocused ? dock.activeForeground : dock.inactiveForeground;
  const setFocused = ctx?.setFocused;
  const width = ctx?.widthOf(name) ?? DOCK.item;
  const spring = theme.reduceMotion ? null : theme.springs.dock;

  useEffect(() => {
    if (isFocused) setFocused?.(name);
  }, [isFocused, name, setFocused]);

  const widthStyle = useAnimatedStyle(() => ({ width: spring ? withSpring(width, spring) : width }), [width, spring]);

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
        <Icon name={icon} size={DOCK.icon} color={color} strokeWidth={1.9} />
        {isFocused && (
          <Animated.Text
            entering={theme.reduceMotion ? undefined : FadeIn.delay(DOCK.labelDelay).duration(160)}
            numberOfLines={1}
            style={[theme.type.label, { color }]}
          >
            {label}
          </Animated.Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { height: DOCK.item, overflow: 'hidden', borderRadius: DOCK.item / 2 },
  // Wider than any item; the animated clip above sets the visible width.
  item: { height: DOCK.item, flexDirection: 'row', alignItems: 'center', gap: DOCK.labelGap, width: 400 },
});
