import { useEffect, useState } from 'react';
import { Easing, Extrapolation, interpolate, useAnimatedReaction } from 'react-native-reanimated';
import { useScreenAnimation } from 'react-native-screen-transitions';
import type { BlankStackNavigationOptions } from 'react-native-screen-transitions/expo-router';
import { scheduleOnRN } from 'react-native-worklets';

import type { Theme } from '@/theme';

/**
 * Screen transitions for the blank stacks (react-native-screen-transitions). Interpolators run on
 * the UI thread. Pushes animate transforms and a backdrop only (no whole-screen opacity, which
 * makes Android composite the page offscreen); every page gets an opaque ground so the page
 * below never shows through.
 */

// Critically damped (damping = 2·√stiffness) and clamped: the page lands in about a quarter of a
// second without overshooting past the edge. The rest thresholds end the spring as soon as the
// page is visually still, instead of waiting out sub-pixel motion.
const push = { damping: 64, stiffness: 1000, mass: 1, overshootClamping: true, restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02 };
const fade = { duration: 150, easing: Easing.out(Easing.cubic) };

/** Push / pop: the new page slides in from the right, the page below drifts left under a scrim. */
export function slide(theme: Theme): BlankStackNavigationOptions {
  if (theme.reduceMotion) return crossFade(theme);
  const scrim = theme.isDark ? 0.5 : 0.18;
  const ground = theme.colors.ground;
  return {
    gestureEnabled: true,
    gestureDirection: 'horizontal',
    transitionSpec: { open: push, close: push },
    screenStyleInterpolator: ({ current, next, progress, layouts: { screen } }) => {
      'worklet';
      // The drift under a page above only applies while that page moves (push, pop, back swipe).
      // Once it rests it covers this page anyway, and tying the offset to its motion means a page
      // above that vanished without a close animation (Activity recreated while JS lived on)
      // can't leave this page stuck 28% off-screen.
      const under = next && next.animating === 1 ? -screen.width * 0.28 * Math.min(next.progress, 1) : 0;
      const enter = interpolate(current.progress, [0, 1], [screen.width, 0], Extrapolation.CLAMP);
      return {
        content: {
          style: {
            backgroundColor: ground,
            transform: [{ translateX: enter + under }],
          },
        },
        backdrop: {
          style: {
            backgroundColor: '#000',
            opacity: interpolate(progress, [0, 1], [0, scrim], Extrapolation.CLAMP),
          },
        },
      };
    },
  };
}

/** Search: rises a little and fades in over the current page; swipe down to dismiss. */
export function rise(theme: Theme): BlankStackNavigationOptions {
  if (theme.reduceMotion) return crossFade(theme);
  const ground = theme.colors.ground;
  return {
    gestureEnabled: true,
    gestureDirection: 'vertical',
    transitionSpec: { open: push, close: push },
    screenStyleInterpolator: ({ current, progress, layouts: { screen } }) => {
      'worklet';
      const p = current.progress;
      return {
        content: {
          style: {
            backgroundColor: ground,
            opacity: interpolate(p, [0, 0.6], [0, 1], Extrapolation.CLAMP),
            transform: [{ translateY: interpolate(p, [0, 1], [screen.height * 0.08, 0], Extrapolation.CLAMP) }],
          },
        },
        backdrop: {
          style: { backgroundColor: '#000', opacity: interpolate(progress, [0, 1], [0, 0.3], Extrapolation.CLAMP) },
        },
      };
    },
  };
}

/** Motion: Reduced — a short cross-fade, no movement. */
export function crossFade(theme: Theme): BlankStackNavigationOptions {
  const ground = theme.colors.ground;
  return {
    gestureEnabled: false,
    transitionSpec: { open: fade, close: fade },
    screenStyleInterpolator: ({ current }) => {
      'worklet';
      return { content: { style: { backgroundColor: ground, opacity: current.progress } } };
    },
  };
}

/**
 * True once this screen's enter transition has landed (immediately for a stack's first screen).
 * Screens hold back heavy first renders until then so mounting never competes with the animation.
 */
export function useTransitionSettled() {
  const animation = useScreenAnimation();
  const [settled, setSettled] = useState(false);
  useAnimatedReaction(
    () => animation.value.current.settled === 1 && animation.value.current.progress > 0.99,
    (done, prev) => {
      if (done && !prev) scheduleOnRN(setSettled, true);
    },
  );
  // Safety net if the screen never reports a settled frame (e.g. a cancelled gesture).
  useEffect(() => {
    if (settled) return;
    const t = setTimeout(() => setSettled(true), 450);
    return () => clearTimeout(t);
  }, [settled]);
  return settled;
}
