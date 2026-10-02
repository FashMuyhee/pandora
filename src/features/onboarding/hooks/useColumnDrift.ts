import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { DriftDirection } from '../constants';

/**
 * Endless vertical drift for a collage column. Runs only while the screen is focused and resumes
 * from where it paused, so going back to Welcome doesn't make the photos jump.
 *
 * @param loop - Distance in px of one full pass; the column renders its tiles enough times that
 *   jumping back by `loop` is invisible.
 * @param duration - Milliseconds for one pass.
 * @param drift - Direction, or 'still' for no motion.
 * @param disabled - Hold still (Reduced motion).
 * @returns An animated style for the column's `Animated.View`.
 */
export function useColumnDrift(loop: number, duration: number, drift: DriftDirection, disabled: boolean) {
  const offset = useSharedValue(0);
  const target = drift === 'down' ? loop : drift === 'up' ? -loop : 0;

  useFocusEffect(
    useCallback(() => {
      if (target === 0 || disabled) return;
      const linear = { easing: Easing.linear };
      const remaining = duration * (1 - offset.get() / target);
      const pass = withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(target, { ...linear, duration })), -1);
      offset.set(withSequence(withTiming(target, { ...linear, duration: remaining }), pass));
      return () => cancelAnimation(offset);
    }, [target, duration, disabled, offset]),
  );

  return useAnimatedStyle(() => ({ transform: [{ translateY: offset.value }] }));
}
