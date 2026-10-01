import { useCallback, type Ref } from 'react';
import type { ScrollView, ScrollViewProps } from 'react-native';
import Animated, { useAnimatedRef, useScrollOffset, type SharedValue } from 'react-native-reanimated';

type ScrollNode = Animated.ScrollView | null;

/**
 * Merged refs per forwarded ref, so a list re-render passes the same callback ref and the
 * scroll listener is never detached and re-attached.
 */
const mergedRefs = new WeakMap<object, (node: ScrollNode) => void>();

/** Points both the list's own ref and our animated ref at the scroll view. */
function mergeRefs(forwarded: Ref<ScrollView> | undefined, animated: (node: ScrollNode) => void) {
  if (!forwarded) return animated;
  let merged = mergedRefs.get(forwarded);
  if (!merged) {
    merged = (node: ScrollNode) => {
      animated(node);
      const instance = node as unknown as ScrollView | null;
      if (typeof forwarded === 'function') forwarded(instance);
      else forwarded.current = instance;
    };
    mergedRefs.set(forwarded, merged);
  }
  return merged;
}

/**
 * UI-thread scroll offset for a FlashList (or any list with `renderScrollComponent`).
 *
 * FlashList calls `onScroll` from JS and owns its scroll view's `onScroll`, so a Reanimated
 * scroll handler can't be attached directly. Instead the list renders a Reanimated
 * `Animated.ScrollView`, and `useScrollOffset` listens to its native scroll events alongside
 * FlashList's own handler.
 *
 * @returns `scrollY`: shared vertical offset in px, readable in worklets.
 *   `renderScrollComponent`: pass to the list's `renderScrollComponent` prop (stable).
 */
export function useListScrollOffset(): {
  scrollY: SharedValue<number>;
  renderScrollComponent: (props: ScrollViewProps & { ref?: Ref<ScrollView> }) => React.ReactElement;
} {
  const animatedRef = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useScrollOffset(animatedRef);

  const renderScrollComponent = useCallback(
    ({ ref, ...props }: ScrollViewProps & { ref?: Ref<ScrollView> }) => (
      <Animated.ScrollView {...props} ref={mergeRefs(ref, animatedRef as unknown as (node: ScrollNode) => void)} />
    ),
    [animatedRef],
  );

  return { scrollY, renderScrollComponent };
}
