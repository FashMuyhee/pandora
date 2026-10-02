import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DOUBLE_TAP_ZOOM, MAX_ZOOM } from '../../constants';

/** Props for `PdfZoom`. */
export interface PdfZoomProps {
  /** Viewport size in px. */
  width: number;
  height: number;
  /** Called with the zoom once a pinch or double-tap settles (1 = fitted). */
  onZoom: (zoom: number) => void;
  /** The page list. */
  children: ReactNode;
}

/**
 * Pinch / double-tap zoom over the PDF page list. Zooms toward the fingers; while zoomed, a
 * sideways drag pans across the page and an up/down drag still scrolls the list.
 */
export function PdfZoom({ width, height, onZoom, children }: PdfZoomProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);
  const focalX = useSharedValue(0);
  const focalY = useSharedValue(0);

  const clamp = (v: number, s: number, size: number) => {
    'worklet';
    const max = (size * (s - 1)) / 2;
    return Math.min(Math.max(v, -max), max);
  };

  const settle = () => {
    'worklet';
    const zoomed = scale.value > 1.01;
    if (!zoomed) {
      scale.value = withTiming(1);
      x.value = withTiming(0);
      y.value = withTiming(0);
    }
    savedScale.value = zoomed ? scale.value : 1;
    savedX.value = zoomed ? x.value : 0;
    savedY.value = zoomed ? y.value : 0;
    scheduleOnRN(onZoom, savedScale.value);
  };

  const pinch = Gesture.Pinch()
    .onStart((e) => {
      focalX.value = e.focalX - width / 2;
      focalY.value = e.focalY - height / 2;
      savedX.value = x.value;
      savedY.value = y.value;
    })
    .onUpdate((e) => {
      const s = Math.min(Math.max(savedScale.value * e.scale, 1), MAX_ZOOM);
      const k = s / savedScale.value;
      scale.value = s;
      x.value = clamp(e.focalX - width / 2 - k * (focalX.value - savedX.value), s, width);
      y.value = clamp(e.focalY - height / 2 - k * (focalY.value - savedY.value), s, height);
    })
    .onEnd(settle);

  // Sideways only: vertical drags belong to the page list.
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-12, 12])
    .onStart(() => {
      savedX.value = x.value;
    })
    .onUpdate((e) => {
      if (scale.value <= 1.01) return;
      x.value = clamp(savedX.value + e.translationX, scale.value, width);
    })
    .onEnd(() => {
      savedX.value = x.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e) => {
      const zoomIn = savedScale.value <= 1.01;
      const to = zoomIn ? DOUBLE_TAP_ZOOM : 1;
      const tx = zoomIn ? clamp((e.x - width / 2) * (1 - to), to, width) : 0;
      const ty = zoomIn ? clamp((e.y - height / 2) * (1 - to), to, height) : 0;
      scale.value = withTiming(to);
      x.value = withTiming(tx);
      y.value = withTiming(ty);
      savedScale.value = to;
      savedX.value = tx;
      savedY.value = ty;
      scheduleOnRN(onZoom, to);
    });

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }] }));

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
      <View style={styles.clip} collapsable={false}>
        <Animated.View style={[styles.fill, style]}>{children}</Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  clip: { flex: 1, overflow: 'hidden' },
  fill: { flex: 1 },
});
