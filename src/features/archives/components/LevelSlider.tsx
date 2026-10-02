import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

import { LEVEL_NAMES } from '../constants';

/** Props for `LevelSlider`. */
export interface LevelSliderProps {
  /** 0 Store … 3 Max. */
  value: number;
  onChange: (level: number) => void;
}

const LAST = LEVEL_NAMES.length - 1;

/** Four-stop compression level track with tappable stop labels (Compress artboard). */
export function LevelSlider({ value, onChange }: LevelSliderProps) {
  const theme = useTheme();
  const at = `${(value / LAST) * 100}%` as const;
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel="Level"
      accessibilityValue={{ text: LEVEL_NAMES[value] }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => onChange(Math.max(0, Math.min(LAST, value + (e.nativeEvent.actionName === 'increment' ? 1 : -1))))}
      style={styles.root}
    >
      <View style={styles.track}>
        <View style={[styles.rail, { backgroundColor: theme.colors.accentSoft }]} />
        <View style={[styles.rail, { width: at, backgroundColor: theme.colors.accent }]} />
        {LEVEL_NAMES.map((_, i) => (
          <View key={i} style={[styles.stop, { left: `${(i / LAST) * 100}%`, backgroundColor: i <= value ? theme.colors.accent : theme.colors.switchOffBorder }]} />
        ))}
        <View style={[styles.thumb, { left: at, backgroundColor: theme.colors.primary }]} />
      </View>
      <View style={styles.labels}>
        {LEVEL_NAMES.map((name, i) => (
          <Pressable key={name} onPress={() => onChange(i)} hitSlop={8} style={[styles.label, { alignItems: i === 0 ? 'flex-start' : i === LAST ? 'flex-end' : 'center' }]}>
            <Text variant="caption" color={i === value ? theme.colors.text : theme.colors.textTertiary} style={i === value ? { fontFamily: theme.type.label.fontFamily } : undefined}>
              {name}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 6 },
  // Inset by the thumb's radius so the end stops sit under the thumb's centre.
  track: { height: 28, marginHorizontal: 11, justifyContent: 'center' },
  rail: { position: 'absolute', left: 0, right: 0, height: 4, borderRadius: 2 },
  stop: { position: 'absolute', width: 8, height: 8, borderRadius: 4, marginLeft: -4 },
  thumb: { position: 'absolute', width: 22, height: 22, borderRadius: 11, marginLeft: -11, boxShadow: '0 2px 8px rgba(0,0,0,0.4)' },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { minWidth: 44, height: 24, justifyContent: 'center' },
});
