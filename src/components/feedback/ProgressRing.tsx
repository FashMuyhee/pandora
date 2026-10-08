import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** Props for `ProgressRing`. */
export interface ProgressRingProps {
  /** 0–1. */
  value: number;
  /** Diameter in px (default 40). */
  size?: number;
  /** Show the percentage in the middle. */
  showPercent?: boolean;
  /** Drawn in the middle instead of the percentage (e.g. a pause glyph). */
  children?: ReactNode;
}

/** Circular determinate progress in the accent colour; eases between updates. */
export function ProgressRing({ value, size = 40, showPercent, children }: ProgressRingProps) {
  const theme = useTheme();
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const length = 2 * Math.PI * radius;
  const shown = useSharedValue(value);

  useEffect(() => {
    shown.value = withTiming(value, { duration: 180 });
  }, [shown, value]);

  const arc = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - shown.value) }));

  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(value * 100) }} style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={theme.colors.surfaceRaised} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.colors.accent}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={length}
          animatedProps={arc}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children ? (
        <View style={styles.center}>{children}</View>
      ) : showPercent && (
        <View style={styles.center}>
          <Text variant="mono" maxFontSizeMultiplier={1} style={styles.percent}>
            {Math.round(value * 100)}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  percent: { fontSize: 11 },
});
