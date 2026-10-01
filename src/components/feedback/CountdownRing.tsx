import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const SIZE = 36;
const STROKE = 3;
const RADIUS = (SIZE - STROKE) / 2;
const LENGTH = 2 * Math.PI * RADIUS;

/** Props for `CountdownRing`. */
export interface CountdownRingProps {
  /** Total seconds; the ring drains over this time. */
  seconds: number;
}

/** 36 px accent ring that drains over `seconds`, with the whole seconds left in the middle. */
export function CountdownRing({ seconds }: CountdownRingProps) {
  const theme = useTheme();
  const progress = useSharedValue(0);
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    progress.value = withTiming(1, { duration: seconds * 1000, easing: Easing.linear });
    const started = Date.now();
    const tick = setInterval(() => setLeft(Math.max(0, seconds - Math.floor((Date.now() - started) / 1000))), 250);
    return () => clearInterval(tick);
  }, [progress, seconds]);

  const ring = useAnimatedProps(() => ({ strokeDashoffset: LENGTH * progress.value }));

  return (
    <View aria-hidden style={styles.root}>
      <Svg width={SIZE} height={SIZE} style={styles.svg}>
        <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke={theme.colors.surfaceRaised} strokeWidth={STROKE} fill="none" />
        <AnimatedCircle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          stroke={theme.colors.accent}
          strokeWidth={STROKE}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={LENGTH}
          animatedProps={ring}
          // Start at 12 o'clock and drain clockwise.
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </Svg>
      <Text variant="mono" style={styles.count}>
        {left}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: SIZE, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  svg: { position: 'absolute' },
  count: { fontSize: 13 },
});
