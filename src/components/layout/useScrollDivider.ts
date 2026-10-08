import Animated, { interpolate, useAnimatedRef, useAnimatedStyle, useScrollOffset } from 'react-native-reanimated';

/** Scroll distance (px) over which a top bar's hairline fades in. */
const FADE_PX = 12;

/**
 * Tracks a ScrollView's offset on the UI thread and fades a top bar's hairline divider in once
 * content starts sliding under the bar.
 *
 * @returns `scrollRef` for the `Animated.ScrollView`, and `dividerStyle` for the hairline.
 */
export function useScrollDivider() {
  const scrollRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollOffset(scrollRef);
  const dividerStyle = useAnimatedStyle(() => ({ opacity: interpolate(scrollY.value, [0, FADE_PX], [0, 1], 'clamp') }));
  return { scrollRef, dividerStyle };
}
