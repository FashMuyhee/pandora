import { useCallback } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Extrapolation, interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { useListScrollOffset } from '@/lib/useListScrollOffset';

/** Scroll distance (px) over which the compact title fades in, ending as the large title leaves. */
const HANDOFF = 28;
/** How far (px) the compact title rises while fading in. */
const RISE = 8;
/** Large title scale once it has scrolled away. */
const MIN_SCALE = 0.94;
/** Used until the large title has been measured (roughly its bottom edge). */
const DEFAULT_TITLE_BOTTOM = 80;

/**
 * Scroll-linked collapsing header for the folder screen. As the large title scrolls under the
 * top bar it fades and shrinks, and a compact title fades and rises into the bar. Everything is
 * computed in worklets from the scroll offset, so it tracks the finger frame by frame without
 * any JS re-render.
 *
 * @param reduceMotion - Use opacity only (no movement or scaling).
 * @returns
 * - `renderScrollComponent`: pass to the FlashList so its scroll offset reaches the UI thread.
 * - `onTitleLayout`: attach to the large title to measure where it ends.
 * - `largeTitleStyle`, `compactTitleStyle`, `dividerStyle`: animated styles.
 * - `reset()`: jump back to the top state (e.g. after the list remounts).
 * - `scrollY`, `titleBottom`: the shared values behind them, for extra scroll-linked UI.
 */
export function useCollapsingHeader(reduceMotion: boolean) {
  const { scrollY, renderScrollComponent } = useListScrollOffset();
  const titleBottom = useSharedValue(DEFAULT_TITLE_BOTTOM);

  const onTitleLayout = useCallback(
    (e: LayoutChangeEvent) => {
      const { y, height } = e.nativeEvent.layout;
      titleBottom.set(y + height);
    },
    [titleBottom],
  );

  const reset = useCallback(() => {
    scrollY.set(0);
  }, [scrollY]);

  const largeTitleStyle = useAnimatedStyle(() => {
    const end = titleBottom.value;
    const opacity = interpolate(scrollY.value, [0, end * 0.85], [1, 0], Extrapolation.CLAMP);
    if (reduceMotion) return { opacity };
    const scale = interpolate(scrollY.value, [0, end], [1, MIN_SCALE], Extrapolation.CLAMP);
    return { opacity, transform: [{ scale }] };
  });

  const compactTitleStyle = useAnimatedStyle(() => {
    const end = titleBottom.value;
    const progress = interpolate(scrollY.value, [end - HANDOFF, end], [0, 1], Extrapolation.CLAMP);
    if (reduceMotion) return { opacity: progress };
    return { opacity: progress, transform: [{ translateY: (1 - progress) * RISE }] };
  });

  const dividerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [titleBottom.value, titleBottom.value + 16], [0, 1], Extrapolation.CLAMP),
  }));

  return { renderScrollComponent, onTitleLayout, reset, largeTitleStyle, compactTitleStyle, dividerStyle, scrollY, titleBottom };
}
