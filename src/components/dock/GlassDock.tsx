import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { createContext, use, useEffect, useState, type ReactNode, type RefObject } from 'react';
import { Pressable, StyleSheet, Text as RNText, useWindowDimensions, View, type PressableProps } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/ui/Icon';
import { useTheme } from '@/theme';

export interface DockTab {
  name: string;
  label: string;
}

interface DockContextValue {
  setFocused: (name: string) => void;
  widthOf: (name: string) => number;
}

const DockContext = createContext<DockContextValue | null>(null);

const ITEM = 48;
const ICON = 22;
const PAD = 18;
const LABEL_GAP = 8;
const GAP = 4;
const INSET = 8;
/** The Files tab moves the dock left so the create button fits beside it (Browser artboard). */
const LEFT_ALIGNED_TAB = 'files';
const EDGE = 20;
// Label fades in once the pill has (mostly) landed.
const LABEL_DELAY = 140;

export interface GlassDockProps {
  /** The view behind the dock; Android blurs this target. */
  blurTarget: RefObject<View | null>;
  /** Tabs in order, for layout maths (the TabTriggers are the children). */
  tabs: DockTab[];
  children: ReactNode;
}

/**
 * Floating glass dock from the Home artboard: a 64 px pill 24 px above the bottom inset.
 * Every width is computed (labels are measured once), so the active pill, the items and the dock
 * itself spring together and the dock stays centred while a label expands.
 */
export function GlassDock({ blurTarget, tabs, children }: GlassDockProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const [labelWidths, setLabelWidths] = useState<Record<string, number>>({});
  const [focused, setFocused] = useState<string>(tabs[0]?.name ?? '');

  const widthOf = (name: string) => {
    if (name !== focused) return ITEM;
    return PAD + ICON + LABEL_GAP + (labelWidths[name] ?? 0) + PAD;
  };
  const index = Math.max(tabs.findIndex((t) => t.name === focused), 0);
  const pillX = tabs.slice(0, index).reduce((x, t) => x + widthOf(t.name) + GAP, 0);
  const pillW = widthOf(focused);
  const dockW = tabs.reduce((w, t) => w + widthOf(t.name), 0) + GAP * (tabs.length - 1) + INSET * 2;
  const shiftX = focused === LEFT_ALIGNED_TAB ? EDGE - (screenWidth - dockW) / 2 : 0;
  const ready = tabs.every((t) => labelWidths[t.name] !== undefined);

  const spring = theme.reduceMotion ? null : theme.springs.snappy;
  const to = (v: number) => {
    'worklet';
    return spring ? withSpring(v, spring) : v;
  };
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: to(pillX) }], width: to(pillW) }), [pillX, pillW, spring]);
  const dockStyle = useAnimatedStyle(() => ({ width: to(dockW), transform: [{ translateX: to(shiftX) }] }), [dockW, shiftX, spring]);

  const { dock } = theme.colors;
  const shadow = theme.scheme === 'amoled' ? 'none' : theme.isDark ? '0 16px 40px rgba(0,0,0,0.55)' : '0 10px 28px rgba(10,10,12,0.08)';

  return (
    <View pointerEvents="box-none" style={[styles.anchor, { bottom: insets.bottom + theme.size.dockBottom }]}>
      {/* Hidden label measurements. */}
      <View style={styles.measure} pointerEvents="none" aria-hidden>
        {tabs.map((t) => (
          <RNText
            key={t.name}
            style={theme.type.label}
            onLayout={(e) => {
              const w = Math.ceil(e.nativeEvent.layout.width);
              setLabelWidths((prev) => (prev[t.name] === w ? prev : { ...prev, [t.name]: w }));
            }}
          >
            {t.label}
          </RNText>
        ))}
      </View>

      <Animated.View
        style={[
          { height: theme.size.dockHeight, borderRadius: theme.size.dockHeight / 2, boxShadow: shadow, opacity: ready ? 1 : 0 },
          dockStyle,
        ]}
      >
        <View
          style={[
            styles.dock,
            { height: theme.size.dockHeight, borderRadius: theme.size.dockHeight / 2, borderColor: dock.border },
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
                { height: ITEM, borderRadius: ITEM / 2, backgroundColor: dock.activeBackground },
                pillStyle,
              ]}
            />
            <DockContext value={{ setFocused, widthOf }}>{children}</DockContext>
          </View>
        </View>
      </Animated.View>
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
  const width = ctx?.widthOf(name) ?? ITEM;
  const spring = theme.reduceMotion ? null : theme.springs.snappy;

  useEffect(() => {
    if (isFocused) setFocused?.(name);
  }, [isFocused, name, setFocused]);

  const widthStyle = useAnimatedStyle(() => ({ width: spring ? withSpring(width, spring) : width }), [width, spring]);

  return (
    <Animated.View style={[{ height: ITEM, overflow: 'hidden', borderRadius: ITEM / 2 }, widthStyle]}>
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
          { height: ITEM, paddingLeft: isFocused ? PAD : (ITEM - ICON) / 2, opacity: pressed && !isFocused ? 0.7 : 1 },
        ]}
      >
        <Icon name={icon} size={ICON} color={color} strokeWidth={1.9} />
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
  measure: {
    position: 'absolute',
    opacity: 0,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  dock: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'center',
    paddingHorizontal: INSET,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  pill: {
    position: 'absolute',
    left: 0,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: LABEL_GAP,
    width: 400,
  },
});
