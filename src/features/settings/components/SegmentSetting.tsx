import { StyleSheet, View } from 'react-native';

import { Segmented, type SegmentOption } from '@/components/ui/Segmented';
import { Text } from '@/components/ui/Text';
import { useTheme } from '@/theme';

/** Props for `SegmentSetting`. */
export interface SegmentSettingProps<T extends string> {
  title: string;
  /** Line under the title ("Locks right away · app lock and vault"). */
  note?: string;
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Faded and not pressable (its switch is off). */
  disabled?: boolean;
  last?: boolean;
}

/** A row inside a settings group with a title and a segmented choice under it. */
export function SegmentSetting<T extends string>({ title, note, options, value, onChange, disabled, last }: SegmentSettingProps<T>) {
  const theme = useTheme();
  return (
    <View
      pointerEvents={disabled ? 'none' : 'auto'}
      style={[styles.row, { opacity: disabled ? 0.4 : 1, borderBottomWidth: last ? 0 : 1, borderBottomColor: theme.colors.separator }]}
    >
      <View style={styles.text}>
        <Text variant="body">{title}</Text>
        {note && (
          <Text variant="caption" tone="tertiary">
            {note}
          </Text>
        )}
      </View>
      <Segmented accessibilityLabel={title} options={options} value={value} onChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { paddingHorizontal: 16, paddingVertical: 14, gap: 12 },
  text: { gap: 2 },
});
