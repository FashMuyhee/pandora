import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

import { Text } from './Text';

/** One choice in a `Segmented` control. */
export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

/** Props for `Segmented`. */
export interface SegmentedProps<T extends string> {
  options: SegmentOption<T>[];
  /** Currently selected value. */
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the whole group (e.g. "Order"). */
  accessibilityLabel: string;
}

/** Two-or-more segment control on a raised track (Order, Motion, Density). */
export function Segmented<T extends string>({ options, value, onChange, accessibilityLabel }: SegmentedProps<T>) {
  const theme = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={accessibilityLabel}
      style={[styles.track, { backgroundColor: theme.colors.surfaceRaised }]}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onChange(o.value)}
            style={[styles.segment, { backgroundColor: on ? theme.colors.primary : 'transparent' }]}
          >
            <Text
              variant="body"
              color={on ? theme.colors.onPrimary : theme.colors.textSecondary}
              style={{ fontSize: 14, fontFamily: on ? theme.type.label.fontFamily : theme.type.body.fontFamily }}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: 22, padding: 4, gap: 4 },
  segment: { flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
});
