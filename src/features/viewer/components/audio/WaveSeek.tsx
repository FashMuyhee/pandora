import { useMemo, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/theme';

import { waveBars } from '../../utils/audioLabels';
import { formatClock } from '../../utils/mediaTime';

/** Props for `WaveSeek`. */
export interface WaveSeekProps {
  /** Track name, which fixes the bar shape. */
  seed: string;
  current: number;
  duration: number;
  onSeek: (fraction: number) => void;
}

const BARS = 58;

/** Waveform-style seek bar of the audio player: played bars in the accent; tap or drag to seek. */
export function WaveSeek({ seed, current, duration, onSeek }: WaveSeekProps) {
  const theme = useTheme();
  const bars = useMemo(() => waveBars(seed, BARS), [seed]);
  const [width, setWidth] = useState(1);
  const [drag, setDrag] = useState<number | null>(null);
  const frac = drag ?? (duration > 0 ? current / duration : 0);

  const at = (x: number, done: boolean) => {
    const f = Math.min(Math.max(x / width, 0), 1);
    if (done) {
      setDrag(null);
      onSeek(f);
    } else setDrag(f);
  };
  const pan = Gesture.Pan()
    .minDistance(0)
    .onBegin((e) => scheduleOnRN(at, e.x, false))
    .onUpdate((e) => scheduleOnRN(at, e.x, false))
    .onFinalize((e) => scheduleOnRN(at, e.x, true));

  return (
    <GestureDetector gesture={pan}>
      <View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Seek"
        accessibilityValue={{ text: `${formatClock(current)} of ${formatClock(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => onSeek(Math.min(Math.max(frac + (e.nativeEvent.actionName === 'increment' ? 0.05 : -0.05), 0), 1))}
        onLayout={(e: LayoutChangeEvent) => setWidth(Math.max(e.nativeEvent.layout.width, 1))}
        style={styles.row}
      >
        {bars.map((v, i) => (
          <View
            key={i}
            style={[styles.bar, { height: Math.max(6, Math.round(v * 40)), backgroundColor: (i + 0.5) / BARS <= frac ? theme.colors.accent : theme.colors.surfaceRaised }]}
          />
        ))}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  row: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bar: { width: 3, borderRadius: 1.5 },
});
