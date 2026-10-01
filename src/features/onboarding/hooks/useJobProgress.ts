import { useEffect } from 'react';
import { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import type { JobState } from '../constants';

/**
 * Fake progress for the demo notification: drifts back and forth while running, freezes otherwise.
 *
 * @param job - Demo job state.
 * @param reduceMotion - Holds still when true.
 * @returns An animated style setting the bar's width.
 */
export function useJobProgress(job: JobState, reduceMotion: boolean) {
  const progress = useSharedValue(0.34);
  useEffect(() => {
    if (job === 'running' && !reduceMotion) progress.value = withRepeat(withTiming(0.58, { duration: 3600 }), -1, true);
    else cancelAnimation(progress);
  }, [job, progress, reduceMotion]);
  return useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
}
