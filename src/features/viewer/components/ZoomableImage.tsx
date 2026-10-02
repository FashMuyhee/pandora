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
  onSize?: (size: ImageSize) => void;
}

/** One page of the image viewer: the picture fitted to the screen, with pinch, pan and double-tap zoom. */
export const ZoomableImage = memo(function ZoomableImage({ uri, width, height, active, zoomed, onTap, onZoomChange, onSize }: ZoomableImageProps) {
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

  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(Math.max(savedScale.value * e.scale, 1), MAX_ZOOM);
    })
    .onEnd(() => {
      const isZoomed = scale.value > 1.01;
      if (!isZoomed) {
        scale.value = withTiming(1);
        x.value = withTiming(0);
        y.value = withTiming(0);
        savedX.value = 0;
        savedY.value = 0;
      }
      savedScale.value = isZoomed ? scale.value : 1;
      scheduleOnRN(onZoomChange, isZoomed);
    });

  const pan = Gesture.Pan()
    .enabled(zoomed)
    .averageTouches(true)
    .onUpdate((e) => {
      // Never past the picture's edges (approximated by the page, scaled).
      const maxX = (width * (scale.value - 1)) / 2;
      const maxY = (height * (scale.value - 1)) / 2;
      x.value = Math.min(Math.max(savedX.value + e.translationX, -maxX), maxX);
      y.value = Math.min(Math.max(savedY.value + e.translationY, -maxY), maxY);
    })
    .onEnd(() => {
      savedX.value = x.value;
      savedY.value = y.value;
    });

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const zoomIn = savedScale.value <= 1.01;
      const to = zoomIn ? DOUBLE_TAP_ZOOM : 1;
      scale.value = withTiming(to);
      savedScale.value = to;
      x.value = withTiming(0);
      y.value = withTiming(0);
      savedX.value = 0;
      savedY.value = 0;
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
          onLoad={(e) => onSize?.({ width: e.source.width, height: e.source.height })}
        />
      </Animated.View>
    </GestureDetector>
  );
});
