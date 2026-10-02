import { useState } from 'react';
import { useAnimatedReaction, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/**
 * Pins the filter chips under the top bar once the large title has collapsed. The chips sit
 * right below the title in the list, so they reach the bar exactly when the scroll passes the
 * title's bottom; from then on a pinned copy shows in their place.
 *
 * @param scrollY - List scroll offset (from `useCollapsingHeader`).
 * @param titleBottom - Where the large title ends in the list (from `useCollapsingHeader`).
 * @returns `pinned` (for touch handling, updated on crossing) and `style` (frame-accurate
 *   visibility for the pinned copy).
 */
export function useStickyChips(scrollY: SharedValue<number>, titleBottom: SharedValue<number>) {
  const [pinned, setPinned] = useState(false);

  useAnimatedReaction(
    () => scrollY.value >= titleBottom.value,
    (now, before) => {
      if (now !== before) scheduleOnRN(setPinned, now);
    },
  );

  const style = useAnimatedStyle(() => ({ opacity: scrollY.value >= titleBottom.value ? 1 : 0 }));

  return { pinned, style };
}
