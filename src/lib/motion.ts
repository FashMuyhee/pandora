/** Small reusable Reanimated hooks. */

import { useEffect } from 'react';
import {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';

/**
 * Rotation that springs to `degrees` whenever it changes.
 *
 * The spring runs on a plain number and the "deg" string is built inside the worklet;
 * interpolating an animation object into a string crashes Reanimated.
 *
 * @param degrees - Target rotation in degrees.
 * @param config - Spring preset (usually from `theme.springs`).
 * @param instant - Jump without animating (Reduced motion).
 * @returns An animated style to spread onto an `Animated.View`.
 */
export function useSpringRotation(degrees: number, config: WithSpringConfig, instant = false) {
  const value = useSharedValue(degrees);
  useEffect(() => {
    value.value = instant ? degrees : withSpring(degrees, config);
  }, [degrees, instant, config, value]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${value.value}deg` }] }));
}

/**
 * Opacity that breathes between `from` and 1, for skeleton placeholders.
 *
 * @param disabled - Holds a steady opacity instead of pulsing (Reduced motion).
 * @param from - Lowest opacity of the pulse.
 * @param duration - Milliseconds for one half-cycle.
 * @returns An animated style to spread onto an `Animated.View`.
 */
export function usePulse(disabled: boolean, from = 0.5, duration = 700) {
  const opacity = useSharedValue(from);
  useEffect(() => {
    if (disabled) return;
    opacity.value = withRepeat(withTiming(1, { duration }), -1, true);
    return () => cancelAnimation(opacity);
  }, [disabled, duration, opacity]);
  return useAnimatedStyle(() => ({ opacity: opacity.value }));
}
