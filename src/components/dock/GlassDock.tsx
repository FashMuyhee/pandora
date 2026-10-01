import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { createContext, use, useCallback, useEffect, useState, type ReactNode, type RefObject } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent, type PressableProps } from 'react-native';
import Animated, {
  FadeIn,
  LinearTransition,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

interface Slot {
  x: number;
  width: number;
}

interface DockContextValue {
  reportLayout: (name: string, slot: Slot) => void;
  setFocused: (name: string) => void;
}

const DockContext = createContext<DockContextValue | null>(null);

const ITEM_PADDING = 18;
// Label fades in once the pill has (mostly) landed.
const LABEL_DELAY = 140;

export interface GlassDockProps {
  /** The view behind the dock; Android blurs this target. */
  blurTarget: RefObject<View | null>;
  children: ReactNode;
}

/**
 * Floating glass dock from the Home artboard: a 64 px pill centred 24 px above the bottom
 * inset. The active pill slides and stretches between tabs (snappy spring) and its label
 * fades in after it lands.
 */
export function GlassDock({ blurTarget, children }: GlassDockProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [slots, setSlots] = useState<Record<string, Slot>>({});
  const [focused, setFocused] = useState<string | null>(null);

  const reportLayout = useCallback((name: string, slot: Slot) => {
    setSlots((prev) => {
      const old = prev[name];
      if (old && old.x === slot.x && old.width === slot.width) return prev;
      return { ...prev, [name]: slot };
    });
  }, []);

  const target = focused ? slots[focused] : undefined;
  const spring = theme.reduceMotion ? null : theme.springs.snappy;
  const pillStyle = useAnimatedStyle(() => {
    if (!target) return { opacity: 0 };
    return {
      opacity: 1,
      transform: [{ translateX: spring ? withSpring(target.x, spring) : target.x }],
      width: spring ? withSpring(target.width, spring) : target.width,
    };
  }, [target, spring]);

  const { dock } = theme.colors;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.anchor, { bottom: insets.bottom + theme.size.dockBottom }]}
    >
      <View
        style={[
          styles.dock,
          {
            height: theme.size.dockHeight,
            borderRadius: theme.size.dockHeight / 2,
            borderColor: dock.border,
            shadowColor: dock.shadow,
            shadowOpacity: dock.shadowOpacity,
            elevation: dock.shadowOpacity > 0 ? 16 : 0,
          },
        ]}
      >
        <BlurView
          blurTarget={blurTarget}
          blurMethod="dimezisBlurViewSdk31Plus"
          intensity={60}
          tint={theme.isDark ? 'dark' : 'light'}
          style={[StyleSheet.absoluteFill, { backgroundColor: dock.background }]}
        />
        <View style={styles.row}>
          <Animated.View
            style={[
              styles.pill,
              { height: theme.size.dockItem, borderRadius: theme.size.dockItem / 2, backgroundColor: dock.activeBackground },
              pillStyle,
            ]}
          />
          <DockContext value={{ reportLayout, setFocused }}>{children}</DockContext>
        </View>
      </View>
    </View>
  );
}

export interface DockItemProps extends Omit<PressableProps, 'children'> {
  /** Route name; matches the TabTrigger name. */
  name: string;
  label: string;
  icon: IconName;
  /** Injected by TabTrigger when used with `asChild`. */
  isFocused?: boolean;
  href?: string;
}

export function DockItem({ name, label, icon, isFocused = false, href: _href, onPress, ...rest }: DockItemProps) {
  const theme = useTheme();
  const ctx = use(DockContext);
  const { dock } = theme.colors;
  const color = isFocused ? dock.activeForeground : dock.inactiveForeground;
  const setFocused = ctx?.setFocused;

  useEffect(() => {
    if (isFocused) setFocused?.(name);
  }, [isFocused, name, setFocused]);

  const onLayout = (e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    ctx?.reportLayout(name, { x, width });
  };

  return (
    <Animated.View layout={theme.reduceMotion ? undefined : LinearTransition.springify().damping(theme.springs.snappy.damping).stiffness(theme.springs.snappy.stiffness)} onLayout={onLayout}>
      <Pressable
        {...rest}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: isFocused }}
        onPress={(e) => {
          if (!isFocused) Haptics.selectionAsync();
          onPress?.(e);
        }}
        style={[
          styles.item,
          {
            height: theme.size.dockItem,
            minWidth: theme.size.dockItem,
            borderRadius: theme.size.dockItem / 2,
            paddingHorizontal: isFocused ? ITEM_PADDING : 0,
          },
        ]}
      >
        <Icon name={icon} size={theme.size.iconLg} color={color} strokeWidth={1.9} />
        {isFocused && (
          <Animated.Text
            entering={theme.reduceMotion ? undefined : FadeIn.delay(LABEL_DELAY).duration(160)}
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
  anchor: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  dock: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    shadowOffset: { width: 0, height: 16 },
    shadowRadius: 40,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pill: {
    position: 'absolute',
    left: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
