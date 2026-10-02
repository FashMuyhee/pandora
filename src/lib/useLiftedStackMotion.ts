import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { springs } from '@/theme';

/** Wait before the first plate drops in, so the screen has painted. */
const START_DELAY_MS = 180;
/** Gap between plates landing, bottom first. */
const STAGGER_MS = 110;
/** How far (grid units) each plate falls from as it arrives. */
const DROP = 14;
/** Extra height (grid units) the top plate floats up to while breathing. */
const FLOAT = 3;
const FLOAT_HALF_MS = 1600;
/** The float starts once the top plate has settled. */
const FLOAT_DELAY_MS = START_DELAY_MS + STAGGER_MS * 2 + 520;

/** Plate drops in from above as `arrive` goes 0 → 1; the top plate also floats with `float`. */
function usePlateStyle(arrive: SharedValue<number>, unit: number, float?: SharedValue<number>) {
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, arrive.value * 1.4),
    transform: [{ translateY: ((1 - arrive.value) * -DROP - (float ? float.value * FLOAT : 0)) * unit }],
  }));
}

/**
 * Motion for the Lifted Stack mark: the three plates drop in bottom-first, then the top plate keeps
 * floating gently while the light under it brightens and dims with it.
 *
 * @param unit - Pixels per unit of the 108-unit icon grid (mark size / 108).
 * @param disabled - Show the settled mark with no motion (Reduced motion, static uses).
 * @returns Animated styles for the bottom, middle and top plate, and for the glow.
 */
export function useLiftedStackMotion(unit: number, disabled: boolean) {
  const bottom = useSharedValue(disabled ? 1 : 0);
  const middle = useSharedValue(disabled ? 1 : 0);
  const top = useSharedValue(disabled ? 1 : 0);
  const float = useSharedValue(0);

  useEffect(() => {
    const plates = [bottom, middle, top];
    if (disabled) {
      plates.forEach((p) => (p.value = 1));
      float.value = 0;
      return;
    }
    plates.forEach((p, i) => (p.value = withDelay(START_DELAY_MS + i * STAGGER_MS, withSpring(1, springs.gentle))));
    const ease = { duration: FLOAT_HALF_MS, easing: Easing.inOut(Easing.sin) };
    float.value = withDelay(FLOAT_DELAY_MS, withRepeat(withSequence(withTiming(1, ease), withTiming(0, ease)), -1));
    return () => [...plates, float].forEach(cancelAnimation);
  }, [disabled, bottom, middle, top, float]);

  const glow = useAnimatedStyle(() => ({
    opacity: top.value * (0.55 + 0.45 * float.value),
    transform: [{ scaleX: 0.9 + 0.1 * float.value }],
  }));

  return {
    bottom: usePlateStyle(bottom, unit),
    middle: usePlateStyle(middle, unit),
    top: usePlateStyle(top, unit, float),
    glow,
  };
}
