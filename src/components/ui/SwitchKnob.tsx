import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { useTheme } from '@/theme';

/** Knob offsets inside the 44 px track. */
const OFF_X = 2;
const ON_X = 20;

/**
 * Visual-only 44×26 switch from the View options / Settings artboards. Wrap it in a pressable
 * row (see `SwitchRow`) for interaction and accessibility.
 */
export function SwitchKnob({ on }: { on: boolean }) {
  const theme = useTheme();
  const knob = useAnimatedStyle(() => {
    const x = on ? ON_X : OFF_X;
    return { transform: [{ translateX: theme.reduceMotion ? x : withSpring(x, theme.springs.snappy) }] };
  }, [on]);
  return (
    <View
      style={[
        styles.track,
        {
          backgroundColor: on ? theme.colors.accent : theme.colors.switchOff,
          borderColor: on ? theme.colors.accent : theme.colors.switchOffBorder,
        },
      ]}
    >
      <Animated.View
        style={[styles.knob, { backgroundColor: on ? theme.colors.onPrimary : theme.colors.textTertiary }, knob]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { width: 44, height: 26, borderRadius: 13, borderWidth: 1 },
  knob: { position: 'absolute', top: 2, left: 0, width: 20, height: 20, borderRadius: 10 },
});
