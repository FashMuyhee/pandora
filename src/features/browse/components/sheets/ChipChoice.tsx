import { StyleSheet, View } from 'react-native';

import { Chip } from '@/components/ui/Chip';

/** Props for `ChipChoice`. */
export interface ChipChoiceProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

/** Wrapping row of chips where exactly one is selected (sort key, group by). */
export function ChipChoice<T extends string>({ options, value, onChange }: ChipChoiceProps<T>) {
  return (
    <View style={styles.row}>
      {options.map((o) => (
        <Chip key={o.value} label={o.label} selected={value === o.value} onPress={() => onChange(o.value)} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
