/** Small reusable Reanimated hooks. */

import { useEffect } from 'react';
import {
  cancelAnimation,
  Easing,
  FadeOutDown,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSpring,
  withTiming,
  type EntryExitAnimationFunction,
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

/**
 * Dock ↔ bottom bar handoff. The dock leaves first (DOCK_OUT_MS, ease-in), then the bar rises;
 * on the way back the bar fades out first and the dock returns after DOCK_RETURN_DELAY_MS.
 */
export const DOCK_OUT_MS = 200;
export const DOCK_RETURN_DELAY_MS = 120;

/** Entrance of floating bottom bars, starting once the dock has gone. */
const BAR_DELAY_MS = DOCK_OUT_MS - 20;
const BAR_IN_MS = 380;
/** Starts just below the screen edge (bar height + bottom margin), not a whole screen away. */
const BAR_TRAVEL = 140;
/** Ease overshoot: about 4% of the travel, a few pixels of settle. */
const BAR_OVERSHOOT = 0.8;

/**
 * Entering animation for floating bottom bars (selection actions): waits for the dock to leave,
 * then rises from just below the screen edge with an ease-out that overshoots by a few pixels and
 * settles, fading in as it comes. Uses a short custom travel; `SlideInDown` starts a full
 * screen-height away, which turns even a small overshoot into a large bounce.
 *
 * @param reduceMotion - No animation (Reduced motion).
 * @returns A Reanimated entering animation, or undefined.
 */
export function bottomBarEntering(reduceMotion: boolean): EntryExitAnimationFunction | undefined {
  if (reduceMotion) return undefined;
  return () => {
    'worklet';
    return {
      initialValues: { opacity: 0, transform: [{ translateY: BAR_TRAVEL }] },
      animations: {
        opacity: withDelay(BAR_DELAY_MS, withTiming(1, { duration: 180 })),
        transform: [
          { translateY: withDelay(BAR_DELAY_MS, withTiming(0, { duration: BAR_IN_MS, easing: Easing.out(Easing.back(BAR_OVERSHOOT)) })) },
        ],
      },
    };
  };
}

/**
 * Exit for floating bottom bars: a quick fade downwards.
 *
 * @param reduceMotion - No animation (Reduced motion).
 * @returns A Reanimated layout animation, or undefined.
 */
export function bottomBarExiting(reduceMotion: boolean) {
  return reduceMotion ? undefined : FadeOutDown.duration(160);
}
