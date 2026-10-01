import { FadeInDown } from 'react-native-reanimated';

import type { Theme } from '@/theme';

/**
 * Staggered "arrive" entering animation for the first visible rows of a list.
 *
 * @param index - Row position among the first rows, or undefined for rows that shouldn't animate.
 * @param theme - Current theme (motion settings and stagger tokens).
 * @returns A Reanimated entering animation, or undefined for no animation.
 */
export function arriveAnimation(index: number | undefined, theme: Theme) {
  if (theme.reduceMotion || index === undefined || index >= theme.motion.staggerCap) return undefined;
  return FadeInDown.delay(index * theme.motion.stagger).springify().damping(26).stiffness(170);
}
