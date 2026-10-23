import { Image } from 'expo-image';
import { memo, useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DOUBLE_TAP_ZOOM, MAX_ZOOM } from '../constants';
import type { ImageSize } from '../utils/imageChips';

/** Props for `ZoomableImage`. */
export interface ZoomableImageProps {
  /** `file://` URI of the picture. */
  uri: string;
  /** File name, handed back with `onSize` so the pager can pass one stable callback to every page. */
  name: string;
  /** Page size in px. */
  width: number;
  height: number;
  /** False for off-screen pages; leaving a page resets its zoom. */
  active: boolean;
  /** Pans are only claimed while zoomed, so the pager can swipe otherwise. */
  zoomed: boolean;
  onTap: () => void;
  onZoomChange: (zoomed: boolean) => void;
  /** Decoded pixel size, once the picture has loaded. */
  onSize?: (name: string, size: ImageSize) => void;
}

/** One page of the image viewer: the picture fitted to the screen, with pinch, pan and double-tap zoom. */
export const ZoomableImage = memo(function ZoomableImage({ uri, name, width, height, active, zoomed, onTap, onZoomChange, onSize }: ZoomableImageProps) {
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  useEffect(() => {
    if (active) return;
    scale.value = 1;
    savedScale.value = 1;
    x.value = 0;
    y.value = 0;
  }, [active, scale, savedScale, x, y]);

  // Focal point and offset when the pinch began, to zoom toward the fingers.
  const startFocalX = useSharedValue(0);
  const startFocalY = useSharedValue(0);

  /** Keeps an offset inside the picture's edges (approximated by the page, scaled). */
  const clamp = (v: number, s: number, size: number) => {
    'worklet';
    const max = (size * (s - 1)) / 2;
    return Math.min(Math.max(v, -max), max);
  };

  const pinch = Gesture.Pinch()
    .onStart((e) => {
      startFocalX.value = e.focalX - width / 2;
      startFocalY.value = e.focalY - height / 2;
      savedX.value = x.value;
      savedY.value = y.value;
    })
    .onUpdate((e) => {
      const s = Math.min(Math.max(savedScale.value * e.scale, 1), MAX_ZOOM);
      const k = s / savedScale.value;
      // The picture point that was under the fingers stays under them (and follows them).
      const fx = e.focalX - width / 2;
      const fy = e.focalY - height / 2;
      scale.value = s;
      x.value = clamp(fx - k * (startFocalX.value - savedX.value), s, width);
      y.value = clamp(fy - k * (startFocalY.value - savedY.value), s, height);
    })
    .onEnd(() => {
      const isZoomed = scale.value > 1.01;
      if (!isZoomed) {
        scale.value = withTiming(1);
        x.value = withTiming(0);
        y.value = withTiming(0);
      }
      savedX.value = isZoomed ? x.value : 0;
      savedY.value = isZoomed ? y.value : 0;
      savedScale.value = isZoomed ? scale.value : 1;
      scheduleOnRN(onZoomChange, isZoomed);
    });

  const pan = Gesture.Pan()
    .enabled(zoomed)
    .averageTouches(true)
    .onStart(() => {
      savedX.value = x.value;
      savedY.value = y.value;
    })
    .onUpdate((e) => {
      x.value = clamp(savedX.value + e.translationX, scale.value, width);
      y.value = clamp(savedY.value + e.translationY, scale.value, height);
    })
    .onEnd(() => {
      savedX.value = x.value;
      savedY.value = y.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd((e) => {
      const zoomIn = savedScale.value <= 1.01;
      const to = zoomIn ? DOUBLE_TAP_ZOOM : 1;
      // Zoom in toward the tapped spot; zooming out recentres.
      const tx = zoomIn ? clamp((e.x - width / 2) * (1 - to), to, width) : 0;
      const ty = zoomIn ? clamp((e.y - height / 2) * (1 - to), to, height) : 0;
      scale.value = withTiming(to);
      x.value = withTiming(tx);
      y.value = withTiming(ty);
      savedScale.value = to;
      savedX.value = tx;
      savedY.value = ty;
      scheduleOnRN(onZoomChange, zoomIn);
    });

  const singleTap = Gesture.Tap().onEnd(() => {
    scheduleOnRN(onTap);
  });

  const gesture = Gesture.Simultaneous(pinch, pan, Gesture.Exclusive(doubleTap, singleTap));

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[{ width, height }, style]}>
        <Image
          source={{ uri }}
          recyclingKey={uri}
          contentFit="contain"
          transition={120}
          style={StyleSheet.absoluteFill}
          onLoad={(e) => onSize?.(name, { width: e.source.width, height: e.source.height })}
        />
      </Animated.View>
    </GestureDetector>
  );
});
