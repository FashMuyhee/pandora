import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/theme';

/** Props for `JobProgressBar`. */
export interface JobProgressBarProps {
  /** 0–1. */
  fraction: number;
  /** Grey instead of accent. */
  paused: boolean;
}

/** Thin determinate bar that glides between progress updates. */
export function JobProgressBar({ fraction, paused }: JobProgressBarProps) {
  const theme = useTheme();
  const shown = useSharedValue(fraction);
  useEffect(() => {
    shown.set(withTiming(fraction, { duration: theme.reduceMotion ? 0 : 300 }));
  }, [fraction, shown, theme.reduceMotion]);
  const fill = useAnimatedStyle(() => ({ width: `${shown.get() * 100}%` }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.floor(fraction * 100) }}
      style={[styles.track, { backgroundColor: theme.colors.accentSoft }]}
    >
      <Animated.View style={[styles.fill, { backgroundColor: paused ? theme.colors.textTertiary : theme.colors.accent }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 6, borderRadius: 3, overflow: 'hidden' },
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 3 },
});
