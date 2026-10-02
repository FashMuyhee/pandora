import { useCallback, useRef, useState } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Pixels of finger scroll before the bars react, so small jitters don't flicker them. */
const THRESHOLD = 12;

/**
 * Hides floating bars while the user scrolls down through content and brings them back when
 * they scroll up or reach the end. Programmatic scrolls (jump to page) are ignored.
 *
 * @returns `visible`, the scroll props to spread on the list (`onScroll`, `onScrollBeginDrag`,
 *   `onMomentumScrollEnd`, `scrollEventThrottle`), and `show()` to bring the bars back and stop
 *   reacting until the next drag (call it before scrolling from code).
 */
export function useHideOnScroll() {
  const [visible, setVisible] = useState(true);
  const dragging = useRef(false);
  const anchor = useRef(0);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!dragging.current) return;
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const y = contentOffset.y;
    if (y + layoutMeasurement.height >= contentSize.height - THRESHOLD) {
      setVisible(true);
      anchor.current = y;
      return;
    }
    const dy = y - anchor.current;
    if (Math.abs(dy) < THRESHOLD) return;
    setVisible(dy < 0 || y <= 0);
    anchor.current = y;
  }, []);

  const onScrollBeginDrag = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    dragging.current = true;
    anchor.current = e.nativeEvent.contentOffset.y;
  }, []);

  const onMomentumScrollEnd = useCallback(() => {
    dragging.current = false;
  }, []);

  const show = useCallback(() => {
    dragging.current = false;
    setVisible(true);
  }, []);

  return { visible, show, scrollProps: { onScroll, onScrollBeginDrag, onMomentumScrollEnd, scrollEventThrottle: 32 } };
}
