import { useEffect } from 'react';
import { useAnimatedStyle, useSharedValue, withSpring, type WithSpringConfig } from 'react-native-reanimated';

/**
 * Rotation that springs to `degrees`. The spring runs on a number and the "deg" string is built
 * inside the worklet; interpolating an animation object into a string crashes Reanimated.
 */
export function useSpringRotation(degrees: number, config: WithSpringConfig, instant = false) {
  const value = useSharedValue(degrees);
  useEffect(() => {
    value.value = instant ? degrees : withSpring(degrees, config);
  }, [degrees, instant, config, value]);
  return useAnimatedStyle(() => ({ transform: [{ rotate: `${value.value}deg` }] }));
}
