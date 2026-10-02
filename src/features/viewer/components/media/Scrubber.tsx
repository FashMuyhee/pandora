import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

/** Props for `Scrubber`. */
export interface ScrubberProps {
  /** Played fraction, 0–1. */
  progress: number;
  /** Buffered fraction, 0–1 (optional lighter track). */
  buffered?: number;
  /** Called with the fraction the user tapped or dragged to (on release). */
  onSeek: (fraction: number) => void;
  /** Called while dragging, so the time label can follow the thumb. */
  onScrub?: (fraction: number | null) => void;
  fill: string;
  track: string;
  bufferColor?: string;
  accessibilityLabel: string;
  /** Spoken value, e.g. "4 minutes 12 seconds of 12 minutes 48". */
  accessibilityValue: string;
}

/** Seek bar of the media players: tap or drag anywhere on it; the thumb grows while dragging. */
export function Scrubber({ progress, buffered, onSeek, onScrub, fill, track, bufferColor, accessibilityLabel, accessibilityValue }: ScrubberProps) {
  const [width, setWidth] = useState(1);
  const [drag, setDrag] = useState<number | null>(null);
  const shown = drag ?? Math.min(Math.max(progress, 0), 1);

  const update = (x: number, done: boolean) => {
    const f = Math.min(Math.max(x / width, 0), 1);
    if (done) {
      setDrag(null);
      onScrub?.(null);
      onSeek(f);
    } else {
      setDrag(f);
      onScrub?.(f);
    }
  };

  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => scheduleOnRN(update, e.x, false))
    .onUpdate((e) => scheduleOnRN(update, e.x, false))
    .onFinalize((e) => scheduleOnRN(update, e.x, true));

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={accessibilityLabel}
        accessibilityValue={{ text: accessibilityValue }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(Math.min(Math.max(shown + (e.nativeEvent.actionName === 'increment' ? 0.05 : -0.05), 0), 1))}
        onLayout={(e: LayoutChangeEvent) => setWidth(Math.max(e.nativeEvent.layout.width, 1))}
        style={styles.hit}
      >
        <View style={[styles.track, { backgroundColor: track }]}>
          {buffered !== undefined && <View style={[styles.bar, { width: `${Math.min(buffered, 1) * 100}%`, backgroundColor: bufferColor ?? track }]} />}
          <View style={[styles.bar, { width: `${shown * 100}%`, backgroundColor: fill }]} />
        </View>
        <View style={[styles.thumb, drag !== null && styles.thumbActive, { left: `${shown * 100}%`, backgroundColor: fill }]} />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  hit: { height: 32, justifyContent: 'center' },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { position: 'absolute', left: 0, top: 0, bottom: 0, borderRadius: 2 },
  thumb: { position: 'absolute', width: 14, height: 14, borderRadius: 7, marginLeft: -7, top: 9 },
  thumbActive: { width: 20, height: 20, borderRadius: 10, marginLeft: -10, top: 6 },
});
